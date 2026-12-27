import QRCode from "qrcode";
import { SITE_URL } from "@/lib/site";

/** SVG markup of the QR code to the store-detecting /get-app link. */
function appQrSvg(): Promise<string> {
  return QRCode.toString(`${SITE_URL}/get-app?src=web-qr`, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#111111", light: "#ffffff" },
  });
}

/** Server-rendered QR code on the red app panel; not on a phone or an upright tablet, where the store buttons do the job. */
export default async function AppQr({ label }: { label: string }) {
  const svg = await appQrSvg();
  return (
    <figure className="hidden items-center gap-4 lg:flex">
      {/* The SVG comes from the qrcode library with a fixed, internal URL, not user input. */}
      <div className="h-24 w-24 shrink-0 rounded-xl bg-white p-2" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="max-w-[12rem] text-left text-sm font-bold text-white/85">{label}</figcaption>
    </figure>
  );
}
