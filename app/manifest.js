export default function manifest(){
  return {
    name: "Surfloop · Material de surf em segunda mão",
    short_name: "Surfloop",
    description: "Compra e vende material de surf e desportos de prancha perto de ti.",
    start_url: "/",
    display: "standalone",
    background_color: "#04111B",
    theme_color: "#04111B",
    lang: "pt-PT",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
}
