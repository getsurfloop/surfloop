/** Reduz (e roda, em graus) uma foto. Devolve um JPEG. */
export function shrink(file, max = 1600, quality = 0.82, rot = 0){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k);
      const cv = document.createElement("canvas"), side = rot % 180 !== 0;
      cv.width = side ? h : w; cv.height = side ? w : h;
      const c = cv.getContext("2d");
      c.translate(cv.width / 2, cv.height / 2); c.rotate(rot * Math.PI / 180); c.drawImage(img, -w / 2, -h / 2, w, h);
      URL.revokeObjectURL(url);
      cv.toBlob(b => b ? res(b) : rej(new Error("foto")), "image/jpeg", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("foto")); };
    img.src = url;
  });
}
