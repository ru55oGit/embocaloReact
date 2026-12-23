import React, { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

// Header, menú y diálogos: en inglés usan el rojo de la bandera de EE.UU.
// (Old Glory Red #B31942), igual que la card destacada de la home; el resto
// de los idiomas mantiene el rojo de siempre.
const ACCENT_BY_LANGUAGE: Record<string, string> = { en: "#B31942" };
const ACCENT_DEFAULT = "#e74c3c";

const RAIN_EMOJIS = [
  "🍎", "🍌", "🍇", "🍊", "🍓", "🍍", "🔢", "🔤", "🫧", "🎯",
  "⭐", "🌟", "🏆", "💎", "🎮", "🌈", "💪", "🔥", "💫", "🤩",
];

interface LayoutProps {
  children: React.ReactNode;
  onBack?: () => void;
  showFooter?: boolean;
}

// Fondo según idioma: es mantiene el rojo de siempre; en usa el azul de la
// bandera de EE.UU. (Old Glory Blue #0A3161) y pt el verde de la bandera de
// Brasil (#009C3B), de un tono más oscuro arriba al color de la bandera abajo.
// Mismo criterio que el hub (games-boilerplate). Otros idiomas caen al rojo.
const BACKGROUND_BY_LANGUAGE: Record<string, { from: string; to: string }> = {
  es: { from: "#a34747", to: "#F44336" },
  en: { from: "#061d3a", to: "#0A3161" },
  pt: { from: "#005c23", to: "#009C3B" },
};
function languageBackground(lang: string) {
  return BACKGROUND_BY_LANGUAGE[lang] ?? BACKGROUND_BY_LANGUAGE.es;
}

const Layout: React.FC<LayoutProps> = ({ children, onBack, showFooter = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, currentLanguage } = useLanguage();
  const ACCENT = ACCENT_BY_LANGUAGE[currentLanguage] ?? ACCENT_DEFAULT;
  const bg = languageBackground(currentLanguage);
  // El body asoma en el overscroll de celular: que acompañe al idioma.
  useEffect(() => {
    document.body.style.backgroundColor = bg.from;
  }, [bg.from]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const showHeader = location.pathname !== "/";
  const isGameRoute = location.pathname === "/game";

  useEffect(() => {
    const canvas = canvasRef.current;
    // No durante la partida: el disparador necesita tocarse con precisión
    // y la lluvia (pensada para el Home, no para acá) terminaba cayendo
    // justo arriba del tablero, ensuciando la lectura del juego.
    if (!canvas || isGameRoute) return;

    function spawnEmoji() {
      if (!canvas) return;
      const el = document.createElement("div");
      el.className = "rain-emoji";
      el.textContent = RAIN_EMOJIS[Math.floor(Math.random() * RAIN_EMOJIS.length)];
      const left = Math.random() * 100;
      const dur = 5 + Math.random() * 8;
      const size = 1.2 + Math.random() * 1.8;
      const delay = Math.random() * -dur;
      el.style.cssText = `left: ${left}%; font-size: ${size}rem; animation-duration: ${dur}s; animation-delay: ${delay}s;`;
      canvas.appendChild(el);
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, (dur + Math.abs(delay)) * 1000);
    }

    intervalRef.current = setInterval(spawnEmoji, 300);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (canvas) canvas.innerHTML = "";
    };
  }, [isGameRoute]);

  return (
    <>
      <Box sx={{
        width: { xs: "100%", md: "480px" },
        margin: "0 auto",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        // El degradé tiene que fundirse del marrón al rojo en la primer
        // pantalla y quedarse ahí — sin backgroundSize, un box más alto
        // que 100vh (cualquier pantalla de juego con tablero+anuncios)
        // estira ese mismo degradé a lo largo de TODO el contenido, así
        // que para cuando llegás a scrollear ya estás en la punta clara
        // (#F44336 liso) y se pierde el tono marrón — quedaba todo
        // uniformemente más claro/anaranjado que el resto del hub.
        backgroundColor: "#F44336",
        backgroundImage: `linear-gradient(${bg.from}, ${bg.to})`,
        backgroundSize: "100% 100vh",
        backgroundRepeat: "no-repeat",
        overflow: "hidden",
        pb: 2,
      }}>
        <Box ref={canvasRef} sx={{
          position: "absolute", top: 0, left: 0,
          width: "100%", height: "100%",
          pointerEvents: "none", zIndex: 0,
          "& .rain-emoji": {
            position: "absolute", top: "-50px",
            animation: "fall linear infinite",
            userSelect: "none", pointerEvents: "none", opacity: 0.7,
          },
          "@keyframes fall": {
            "0%": { transform: "translateY(-100px) rotate(0deg)", opacity: 0 },
            "10%": { opacity: 0.7 },
            "90%": { opacity: 0.7 },
            "100%": { transform: "translateY(100vh) rotate(360deg)", opacity: 0 },
          },
        }} />

        {showHeader && (
          <Box component="header" sx={{
            display: "flex", alignItems: "center", justifyContent: "center",
            height: 80, px: 2,
            borderBottom: `2px solid ${ACCENT}`,
            background: "#fff",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            width: "100%", position: "relative", zIndex: 10,
          }}>
            {isGameRoute ? (
              <Box sx={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer", zIndex: 3 }}
                onClick={() => onBack ? onBack() : navigate(-1)}>
                <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
                  <path d="M26 6L14 19L26 32" stroke={ACCENT} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Box>
            ) : (
              <Box sx={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", cursor: "pointer", zIndex: 3 }}
                onClick={() => setMenuOpen(true)}>
                <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
                  <rect y="8" width="38" height="4" rx="2" fill={ACCENT} />
                  <rect y="17" width="38" height="4" rx="2" fill={ACCENT} />
                  <rect y="26" width="38" height="4" rx="2" fill={ACCENT} />
                </svg>
              </Box>
            )}
            <Box component="a" href="/" sx={{
              position: "absolute", left: "50%", top: "50%",
              transform: "translate(-50%, -50%)",
              fontFamily: "Lobster, cursive", fontSize: 40, color: ACCENT,
              textDecoration: "none", zIndex: 2, width: "max-content",
              userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none",
            }}>
              {t.appName}
            </Box>
          </Box>
        )}

        <Container disableGutters sx={{
          flex: 1, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "flex-start",
          mt: 2, px: 0, position: "relative", zIndex: 5,
        }}>
          {children}
        </Container>

        {showFooter && (
          <Box component="footer" sx={{
            textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.7)",
            py: 2, position: "relative", zIndex: 5,
          }}>
            © {new Date().getFullYear()} {t.appName} ·{" "}
            <a href="/privacidad" style={{ color: "inherit", textDecoration: "underline" }}>
              {t.privacyPolicyLabel}
            </a>
          </Box>
        )}
      </Box>

      <Drawer anchor="left" open={menuOpen} onClose={() => setMenuOpen(false)}
        PaperProps={{ sx: { width: 280, background: `linear-gradient(180deg, ${bg.from} 0%, ${bg.to} 100%)` } }}>
        <Box sx={{ pt: 4, pb: 2 }}>
          <Box sx={{ textAlign: "center", fontFamily: "Lobster, cursive", fontSize: 32, color: "#fff", mb: 3, px: 2 }}>
            {t.appName}
          </Box>
          <List>
            <ListItem disablePadding>
              <ListItemButton onClick={() => { setMenuOpen(false); navigate("/"); }}
                sx={{ px: 3, py: 2, backgroundColor: "#fff", borderBottom: "1px solid #e0e0e0", "&:hover": { backgroundColor: "#f5f5f5" } }}>
                <ListItemText primary={t.drawerHome} primaryTypographyProps={{ fontSize: 22, fontWeight: 500, color: ACCENT }} />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={() => { setMenuOpen(false); navigate("/game"); }}
                sx={{ px: 3, py: 2, backgroundColor: "#fff", borderBottom: "1px solid #e0e0e0", "&:hover": { backgroundColor: "#f5f5f5" } }}>
                <ListItemText primary={t.drawerPlay} primaryTypographyProps={{ fontSize: 22, fontWeight: 500, color: ACCENT }} />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={() => { setMenuOpen(false); navigate("/privacidad"); }}
                sx={{ px: 3, py: 2, backgroundColor: "#fff", "&:hover": { backgroundColor: "#f5f5f5" } }}>
                <ListItemText primary={t.privacyPolicyLabel} primaryTypographyProps={{ fontSize: 22, fontWeight: 500, color: ACCENT }} />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Layout;
