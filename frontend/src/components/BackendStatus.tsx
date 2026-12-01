import { useEffect, useState } from "react";
import { pingHealth } from "../lib/api.ts";

const TIMEOUT_MS = 5000;
const RETRY_MS = 30000;

/**
 * 後端（AWS stack）已經永久拆除，前端留在 Vercel 當靜態 demo。
 * 要主動告訴訪客「不是網站壞了，是後端已經退役」。
 *
 * 只在「掛掉」時顯示，且一旦探到活著就停止輪詢 —— Appendix 那頁的
 * probe 是刻意要讓人看到紅格子的，這條 banner 不該跟著閃。
 */
function BackendStatus() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function check() {
      const controller = new AbortController();
      const abort = setTimeout(() => controller.abort(), TIMEOUT_MS);
      const ok = await pingHealth(controller.signal);
      clearTimeout(abort);
      if (cancelled) return;
      setOffline(!ok);
      // 活著就不再探；掛著才排下一次重試，等使用者等到後端開機。
      if (!ok) timer = setTimeout(check, RETRY_MS);
    }

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="backend-banner" role="status">
      <span className="backend-banner-dot" />
      <span>
        <strong>Backend retired.</strong> The AWS stack has been torn down for
        good — this is a static demo, so live API calls are disabled.
      </span>
    </div>
  );
}

export default BackendStatus;
