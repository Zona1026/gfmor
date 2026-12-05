# 資料庫升級維護

目前維護模式預設開啟。

- 客端所有路徑顯示 `frontend/src/assets/maintenance.jpg`，不掛載會員、預約或商城頁面。
- 前端 API client 阻擋所有寫入請求，包含轉送到會員 API 的請求。
- 後端在進入登入、權限檢查及資料庫依賴之前，對所有 `/api` 業務請求回傳 HTTP 503。查詢也暫停，因為現有部分 GET handler 會寫入資料。後台 API 同樣暫停，沒有管理員例外。
- `/health`、靜態圖片及 CORS 預檢仍可用。資料庫 migration 腳本不受此 HTTP 攔截影響。

## 啟用與部署

先部署並重啟後端（`MAINTENANCE_MODE=true`），確認業務 API 回傳 503；再部署前端（`VITE_MAINTENANCE_MODE=true`，需要重新建置）。`render.yaml` 已設定這兩個變數。既有 Render 服務也須確認實際環境變數值。

後端啟動指令改為 `python scripts/start_server.py`：維護模式下直接啟動攔截器，不自動執行 migration；關閉維護模式後才恢復原本的 `alembic upgrade head` 啟動流程。既有 Render 服務須同步更新啟動指令，避免沿用舊指令而先執行 migration。

確認舊版網頁的寫入請求也回傳 503，並等待部署前已進入伺服器的請求結束，再進行資料庫更新。PWA 使用者可能仍看到快取的舊頁面，伺服器端攔截仍會阻擋其請求。

這個攔截器涵蓋本專案的 API。若另有會員 API、排程或外部服務直接存取同一資料庫，也須在該服務停用寫入後才能更新資料庫。

## 恢復服務

資料庫更新並確認完成後：

1. 設定後端 `MAINTENANCE_MODE=false`，重新啟動或部署後端。
2. 設定前端 `VITE_MAINTENANCE_MODE=false`，重新建置及部署前端。
3. 本機開發時，同樣分別設定根目錄 `.env` 與 `frontend/.env`，並重啟開發服務。

兩邊都要關閉維護模式才能完整恢復。不要在更新資料庫前僅憑維護圖片判斷寫入已停止。
