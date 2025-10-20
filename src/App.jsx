import { useEffect, useRef, useState } from "react";
import { aSessionGet, aSessionSet } from "./alopexSession";

const TOKEN_KEY = "reactToken";

export default function App() {
  const [token, setToken] = useState(() => aSessionGet(TOKEN_KEY) || "");
  const [gridToken, setGridToken] = useState("");
  const iframeRef = useRef(null);

  // 메시지 수신 (GRID_READY, GRID_TOKEN_SYNC)
  useEffect(() => {
    const onMessage = (e) => {
      const data = e && e.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "GRID_READY") {
        postTokenToGrid(token);
      } else if (data.type === "GRID_TOKEN_SYNC") {
        setGridToken(typeof data.token === "string" ? data.token : "");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [token]);

  const saveToken = () => {
    aSessionSet(TOKEN_KEY, token);
    postTokenToGrid(token);
    alert("React: $a.session에 토큰 저장 완료");
  };

  const loadToken = () => {
    const v = aSessionGet(TOKEN_KEY) || "";
    setToken(v);
    alert("React: $a.session에서 토큰 로드 완료");
  };

  const postTokenToGrid = (t) => {
    const frame = iframeRef.current && iframeRef.current.contentWindow;
    if (frame && typeof frame.postMessage === "function") {
      frame.postMessage({ type: "SET_TOKEN", token: t }, "*");
    }
  };

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h1>React (JS) ↔ $a.session ↔ Iframe 데모 (무의존)</h1>

      <section style={{ display: "grid", gap: 8, maxWidth: 640 }}>
        <label>
          <div>토큰(React):</div>
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="예) abc.def.ghi"
            style={{ width: "100%,", padding: 8 }}
          />
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={saveToken}>
            $a.session에 저장(set)
          </button>
          <button type="button" onClick={loadToken}>
            $a.session에서 읽기(get)
          </button>
        </div>
        <div>
          <strong>Iframe(그리드)에서 읽은 토큰:</strong> {gridToken || "(비어있음)"}
        </div>
      </section>

      <hr style={{ margin: "16px 0" }} />

      <h2>그리드 Iframe</h2>
      <p style={{ marginTop: -8, color: "#666" }}>
        아래는 <code>public/grid.html</code> 을 iframe으로 로드합니다. (이번 버전은 순수 JS 테이블 그리드로 구현)
      </p>

      <iframe
        ref={iframeRef}
        src="/grid.html"
        style={{ width: "100%", height: 520, border: "1px solid #ccc", borderRadius: 8 }}
        title="Grid Demo"
      />
    </div>
  );
}

// export default App;
