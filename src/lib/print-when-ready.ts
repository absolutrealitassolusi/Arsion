/**
 * Panggil window.print() setelah semua <img> di dalam `root` (tanda tangan,
 * lampiran, bukti bayar/pajak) selesai dimuat - kalau langsung print, gambar
 * yang belum kelar ke-download ikut kecetak kosong. Sama kayak SiPV yang
 * nunggu lampiran siap dulu baru buka dialog print.
 *
 * Gambar yang gagal dimuat (mis. signed URL kedaluwarsa) dianggap "selesai"
 * supaya print tetap jalan; ada batas waktu `timeoutMs` buat koneksi lambat.
 */
export async function printWhenImagesReady(
  root: ParentNode = document,
  selector = "img",
  timeoutMs = 30_000
): Promise<void> {
  const images = Array.from(root.querySelectorAll<HTMLImageElement>(selector));
  const pending = images.filter((img) => !img.complete);

  if (pending.length > 0) {
    const allLoaded = Promise.all(
      pending.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          })
      )
    );
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs));
    await Promise.race([allLoaded, timeout]);
  }

  window.print();
}
