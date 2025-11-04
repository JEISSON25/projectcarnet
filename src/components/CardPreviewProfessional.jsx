// src/components/CardPreviewProfessional.jsx
import React from "react";
import { Card, CardContent, Box, Typography, Avatar, Chip, Tooltip } from "@mui/material";
import WifiTetheringIcon from '@mui/icons-material/WifiTethering';
import QrCode2Icon from '@mui/icons-material/QrCode2';

export default function CardPreviewProfessional({ card, qrUrl }) {
  if (!card) return null;

  const initials = `${(card.nombres||"").charAt(0)}${(card.apellidos||"").charAt(0)}`.toUpperCase();
  const hasNfc = !!card.nfcPayload || !!card.nfcWrittenAt;

  return (
    <Card sx={{
      display: "flex",
      borderRadius: 3,
      boxShadow: "0 8px 24px rgba(12,24,69,0.08)",
      overflow: "hidden",
      mt: 2
    }}>
      <Box sx={{
        width: 300,
        background: "linear-gradient(180deg,#0B5FFF 0%, #3EA0FF 100%)",
        color: "white",
        p:3,
        display:"flex",
        flexDirection:"column",
        justifyContent:"space-between"
      }}>
        <Box>
          <Box sx={{ display:"flex", gap:2, alignItems:"center" }}>
            <Avatar sx={{ bgcolor: "#ffffff20", width:72, height:72, fontWeight:800, fontSize:20 }}>{initials}</Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight:700 }}>{card.nombres} {card.apellidos}</Typography>
              <Typography variant="caption" sx={{ opacity:0.95 }}>Documento: {card.documento}</Typography>
            </Box>
          </Box>

          <Typography variant="body2" sx={{ mt:2, opacity:0.95 }}>{card.nombreProyecto || ""}</Typography>
        </Box>

        <Box>
          <Typography variant="caption" sx={{ opacity:0.85 }}>Servicios</Typography>
          <Box sx={{ mt:1, display:"flex", gap:1, flexWrap:"wrap" }}>
            {card.servicios && Object.entries(card.servicios).map(([k,v]) => v ? <Chip key={k} label={k} size="small" sx={{ bgcolor:"rgba(255,255,255,0.12)", color:"#fff", borderRadius:1 }} /> : null)}
          </Box>
        </Box>
      </Box>

      <CardContent sx={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center", gap:2 }}>
        <Box sx={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight:700 }}>{card.nombres} {card.apellidos}</Typography>
            <Typography variant="body2" color="text.secondary">Rol: {card.role}</Typography>
            <Typography variant="body2" color="text.secondary">Proyecto: {card.nombreProyecto}</Typography>
          </Box>

          <Box sx={{ textAlign:"center" }}>
            {qrUrl ? (
              <img src={qrUrl} alt="qr" style={{ width:120, height:120, borderRadius:10, background:"#fff", padding:8 }} />
            ) : (
              <Box sx={{ width:120, height:120, bgcolor:"#f0f2f8", borderRadius:1 }} />
            )}
            <Box sx={{ display:"flex", alignItems:"center", justifyContent:"center", gap:1, mt:1 }}>
              <Tooltip title={hasNfc ? "Tag NFC disponible" : "NFC no escrito"}>
                <span>
                  <WifiTetheringIcon sx={{ color: hasNfc ? "#0B5FFF" : "rgba(0,0,0,0.2)" }} />
                </span>
              </Tooltip>
              <Tooltip title="QR">
                <QrCode2Icon sx={{ color: "#0B5FFF" }} />
              </Tooltip>
            </Box>
            <Typography variant="caption" display="block" sx={{ mt:1 }}>Presenta este código para verificación</Typography>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary">
          Este carnet habilita el acceso a los servicios seleccionados según el rol. Si el tag NFC está programado, también puedes usar lectura NFC.
        </Typography>
      </CardContent>
    </Card>
  );
}
