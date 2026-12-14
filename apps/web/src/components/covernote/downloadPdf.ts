/**
 * Saves a rendered cover note as an A4 PDF. The element is captured at twice
 * its size for sharp text, then fitted to the page width with 12 mm margins.
 */
export async function downloadCoverNotePdf(element: HTMLElement, fileName: string) {
    const [{ toJpeg }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
    // JPEG keeps the file small (a few hundred KB) while text stays sharp at 2x.
    const image = await toJpeg(element, { pixelRatio: 2, quality: 0.92, backgroundColor: "#ffffff", cacheBust: true });

    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 12;
    const props = pdf.getImageProperties(image);
    let width = pageWidth - margin * 2;
    let height = (props.height * width) / props.width;
    if (height > pageHeight - margin * 2) {
        height = pageHeight - margin * 2;
        width = (props.width * height) / props.height;
    }
    pdf.addImage(image, "JPEG", (pageWidth - width) / 2, margin, width, height);
    pdf.save(fileName);
}
