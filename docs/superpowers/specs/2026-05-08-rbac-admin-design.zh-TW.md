# RBAC 後台管理系統設計

日期：2026-05-08
專案：frontend-admin

## 目標

使用 Vue 3、Pinia、Vue Router 與 Element Plus 建立一套通用的 RBAC 後台管理前端。

第一版必須支援登入驗證、響應式後台導覽、依權限控制路由與選單，以及透過既有 Laravel API `http://backend-admin.test/api` 管理使用者、角色與權限的 CRUD。

## 目前狀態

前端專案目前是 Vue starter 應用程式，已安裝 Vite、TypeScript、Pinia 與 Vue Router。Element Plus 尚未安裝。

後端 OpenAPI 文件目前提供以下資源：

- Auth：`POST /login`、`POST /logout`、`GET /me`
- Permissions：`GET/POST /permissions`、`GET/PUT/DELETE /permissions/{permission}`
- Roles：`GET/POST /roles`、`GET/PUT/DELETE /roles/{role}`
- Users：`GET/POST /users`、`GET/PUT/DELETE /users/{user}`

API 使用 bearer token 驗證，回應格式為 Laravel 常見 JSON 結構，包含 `data`、分頁 `meta`，以及驗證錯誤 payload。

## 選定方案

採用模組化 RBAC 後台架構。

前端會先建立可重用的基礎層，再實作各資源頁面：

- Auth、Users、Roles、Permissions 的 typed API layer。
- Pinia auth store，保存 token、目前使用者、角色與權限。
- 用於權限式存取控制的 route meta 與 navigation config。
- 使用 Element Plus 建立響應式後台版型。
- Users、Roles、Permissions 各自作為 feature module。

這能讓第一版保持可維護性，同時避免在初期導入 OpenAPI code generation 的成本。API layer 的結構會預留未來導入 generated client 的空間。

## 架構

建議原始碼結構：

```text
src/
  api/
    client.ts
    errors.ts
    types.ts
    modules/
      auth.ts
      permissions.ts
      roles.ts
      users.ts
  components/
    PageHeader.vue
    ConfirmDeleteButton.vue
    FormActions.vue
  config/
    navigation.ts
    permissions.ts
  features/
    permissions/
      pages/
        PermissionCreatePage.vue
        PermissionEditPage.vue
        PermissionListPage.vue
    roles/
      pages/
        RoleCreatePage.vue
        RoleEditPage.vue
        RoleListPage.vue
    users/
      pages/
        UserCreatePage.vue
        UserEditPage.vue
        UserListPage.vue
  layouts/
    AuthLayout.vue
    AdminLayout.vue
  router/
    index.ts
    guards.ts
    routes.ts
  stores/
    auth.ts
  utils/
    permissions.ts
  views/
    DashboardPage.vue
    ForbiddenPage.vue
    LoginPage.vue
    NotFoundPage.vue
```

實作時若 Vue 或 Element Plus 的慣例讓較小的結構更清楚，可以微調實際檔案配置。

## 路由與權限

路由分為公開區與受保護區。

公開路由：

- `/login`

受保護路由：

- `/`
- `/users`
- `/users/create`
- `/users/:id/edit`
- `/roles`
- `/roles/create`
- `/roles/:id/edit`
- `/permissions`
- `/permissions/create`
- `/permissions/:id/edit`
- `/403`
- `/404`

受保護路由使用 route meta：

```ts
meta: {
  requiresAuth: true,
  permission: 'users.view'
}
```

應用程式會集中維護一份權限對照表，用於路由、導覽項目與操作按鈕。側邊欄只顯示目前使用者有權限存取的選單項目。若使用者直接輸入沒有權限的 URL，router 會顯示 403 頁面。

前端權限檢查只負責使用者體驗。後端仍然是最終授權依據。

## 登入驗證流程

Token 存放在 `sessionStorage`，不使用 `localStorage`。

登入流程：

1. 將 email、password 與選填的 token name 送到 `POST /login`。
2. 將回傳的 bearer token 存入 `sessionStorage`。
3. 將回傳的 user、roles、permissions 存入 auth store。
4. 導向 dashboard，或導向原本想進入的受保護路由。

應用程式啟動流程：

1. 若沒有 token，進入受保護路由時導向 `/login`。
2. 若有 token 但尚未載入 user，呼叫 `GET /me`。
3. 若 `/me` 成功，還原 auth store 並繼續進入頁面。
4. 若 `/me` 回傳 401，清除 auth state 並導向 `/login`。

登出流程：

1. 呼叫 `POST /logout`。
2. 清除 token 與 auth state。
3. 導向 `/login`。

## API Layer

第一版 API layer 採手寫並具備 TypeScript 型別。

API layer 應提供：

- 共用 HTTP client，`baseURL = http://backend-admin.test/api`。
- 從 auth store 或 token storage 注入 bearer token。
- 統一解析 `data`、分頁 `meta` 與錯誤格式。
- Auth、Users、Roles、Permissions 的 typed modules。

核心型別包含：

- `User`
- `Role`
- `Permission`
- `PaginatedResponse<T>`
- `ValidationErrorResponse`
- 各資源的 create/update payload types

結構上應保留未來導入 OpenAPI code generation 的空間，讓手寫 modules 隔在小型 service interface 後方。

## 版型與 UI

使用 Element Plus 作為主要 UI library。

後台外殼採混合式響應版型：

- 桌面版：左側 sidebar、上方 header、主要內容區。
- 窄版畫面：可收合 drawer 或 compact navigation pattern。

Header 會顯示目前使用者名稱與登出操作。

Sidebar 由集中式 navigation config 產生，並依權限過濾。

頁面使用實用的後台模式：

- 共用 page header 顯示頁面標題與主要操作。
- 列表使用 Element Plus tables。
- 新增與編輯頁使用 Element Plus forms。
- 分頁使用 Element Plus pagination，並串接 Laravel paginator metadata。
- 刪除前顯示確認對話框。

UI 應保持安靜、適合管理工作密度，並針對重複操作最佳化。

## 功能範圍

Dashboard：

- 顯示目前使用者身份。
- 依權限顯示可用模組入口。

Users：

- 使用分頁列出 users。
- 建立 user，欄位包含 name、email、password、password confirmation 與 roles。
- 編輯 user，欄位包含 name、email、選填 password fields 與 roles。
- 刪除 user，並顯示確認。
- 顯示 API 回傳的驗證錯誤。

Roles：

- 使用分頁列出 roles。
- 建立 role，欄位包含 name 與 permissions。
- 編輯 role，欄位包含 name 與 permissions。
- 刪除 role，並顯示確認。
- 顯示 API 回傳的驗證錯誤。

Permissions：

- 使用分頁列出 permissions。
- 建立 permission，欄位包含 name。
- 編輯 permission，欄位包含 name。
- 刪除 permission，並顯示確認。
- 顯示 API 回傳的驗證錯誤。

除非後端 API 明確提供支援的 query parameters，否則搜尋與篩選不列入第一版範圍。

## 錯誤處理

API 錯誤會集中在同一處正規化。

處理行為：

- `401`：清除 auth state 並導向 `/login`。
- `403`：顯示無權限訊息，或導向 `/403`。
- `404`：顯示 not-found 頁面或資源不存在狀態。
- `422`：將後端驗證錯誤對應到表單欄位。
- 其他錯誤：使用 Element Plus message 顯示通用失敗訊息。

各頁面不應重複解析原始 API 錯誤格式。

## 測試與驗證

第一版驗證以 build 正確性與手動流程覆蓋為主。

必要檢查：

- `npm run build`
- 登入成功，並將 token 存入 `sessionStorage`。
- 重新整理受保護頁面時，透過 `/me` 還原登入狀態。
- 登出會清除 session state。
- Sidebar 會隱藏未授權模組。
- 直接進入未授權路由時顯示 `/403`。
- Users、Roles、Permissions 的 list/create/edit/delete 流程可正常操作。
- 422 驗證錯誤會顯示在表單上。
- 401 回應會讓使用者回到登入頁。

自動化測試可在第一版 RBAC 後台完成後，再視需要加入 Vitest 或 Playwright。

## 非目標

第一版不包含：

- OpenAPI code generation。
- API 尚未支援的搜尋或篩選。
- 超出乾淨 Element Plus admin baseline 的主題客製化。
- 進階 dashboard analytics。
- 多租戶行為。
- 瀏覽器重開後維持登入。

## 實作備註

實作應先用 app shell 與基礎服務取代 Vue starter 畫面，再逐一加入 feature modules。

建議順序：

1. 安裝並接入 Element Plus。
2. 建立 typed API client 與 auth module。
3. 建立 auth store 與 session token persistence。
4. 建立 route definitions 與 route guards。
5. 建立 admin layout 與 auth layout。
6. 建立 login、dashboard、403 與 404 頁面。
7. 建立 permissions CRUD。
8. 建立 roles CRUD 與 permission assignment。
9. 建立 users CRUD 與 role assignment。
10. 執行 build 與工作流程驗證。
