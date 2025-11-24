import { useState } from "react";
import QRCode from "qrcode";
import "./App.css";

export default function App() {
  const [value, setValue] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [useLogo, setUseLogo] = useState(true);
  const [size, setSize] = useState<number>(384);
  const [status, setStatus] = useState<string>("—");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!value.trim()) return;
    setLoading(true);
    setStatus("Oluşturuluyor");
    try {
      const canvas = document.createElement("canvas");
      await QRCode.toCanvas(canvas, value, { width: size, margin: 6, color: { dark: "#000", light: "#fff" } });
      if (logoFile && useLogo) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const img = await new Promise<HTMLImageElement>((res, rej) => {
            const i = new Image();
            i.onload = () => res(i);
            i.onerror = rej;
            i.src = URL.createObjectURL(logoFile);
          });
          const logoSize = Math.floor(size * 0.18);
          const x = Math.floor((canvas.width - logoSize) / 2);
          const y = Math.floor((canvas.height - logoSize) / 2);
          const pad = Math.floor(logoSize * 0.18);
          ctx.fillStyle = "#fff";
          ctx.fillRect(x - pad / 2, y - pad / 2, logoSize + pad, logoSize + pad);
          ctx.drawImage(img, x, y, logoSize, logoSize);
        }
      }
      const url = canvas.toDataURL("image/png");
      setQrUrl(url);
      setStatus("Hazır");
    } catch (e) {
      setStatus("Hata");
    } finally {
      setLoading(false);
    }
  };

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setLogoFile(f);
  };

  const copyToClipboard = async () => {
    if (!qrUrl) return;
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const item = new ClipboardItem({ [blob.type]: blob });
      await navigator.clipboard.write([item]);
      setStatus("Panoya kopyalandı");
      setTimeout(() => setStatus("Hazır"), 1300);
    } catch {
      setStatus("Kopyalama başarısız");
    }
  };

  return (
    <div className="app-wrapper">
      <nav className="nav-wrapper">
        <div className="nav-inner">
          <a href="/">FocusQR</a>
          <a href="https://discord.gg/88e3dYnhC3">Support</a>
        </div>
      </nav>

      <div className="generator-box">
        <div className="top-row">
          <div className="logo" />
          <div className="title-col">
            <h2>QR Generator</h2>
            <div className="subtitle">Enter text or link; optionally add a logo</div>
          </div>
        </div>

        <label className="field-label">Text / Link</label>
        <textarea placeholder="Enter text or link..." value={value} onChange={(e) => setValue(e.target.value)} />

        <div className="file-row">
          <div className="file-col">
            <label className="field-label">Logo (optional)</label>
            <div className="logo-input-row">
              <input type="file" accept="image/*" onChange={handleLogo} />
              <label className="checkbox">
                <input type="checkbox" checked={useLogo} onChange={() => setUseLogo(!useLogo)} />
                Use
              </label>
              <div className="logo-name">{logoFile ? logoFile.name : "No logo selected"}</div>
            </div>
          </div>

          <div className="size-col">
            <label className="field-label">Size</label>
            <div className="size-controls">
              <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                <option value={192}>192</option>
                <option value={256}>256</option>
                <option value={384}>384</option>
                <option value={512}>512</option>
                <option value={768}>768</option>
              </select>

              <button className="generate-btn" onClick={generate} disabled={loading || !value.trim()}>
                {loading ? <span className="spinner" /> : "Generate"}
              </button>

              <a className={`download-btn ${!qrUrl ? "disabled" : ""}`} href={qrUrl} download="qrcode.png">Download PNG</a>
            </div>
          </div>
        </div>

        <div className="preview-row">
          <div className="preview-card">
            {!qrUrl ? <div className="preview-empty" /> : <img src={qrUrl} alt="qr" />}
          </div>

          <div className="status-col">
            <div className="status-label">Status</div>
            <div className="status-value">{qrUrl ? <strong>{status}</strong> : status}</div>
            <div className="action-group">
              <button className={`action-btn ${!qrUrl ? "disabled" : ""}`} onClick={copyToClipboard} disabled={!qrUrl}>Copy PNG</button>
              <a className={`action-btn ${!qrUrl ? "disabled" : ""}`} href={qrUrl} download="qrcode.png">Save</a>
            </div>
          </div>
        </div>
      </div>

      <p className="footer">made by Focus</p>
    </div>
  );
}
