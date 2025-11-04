// src/pages/GenerateQR.jsx
import React, { useEffect, useState } from "react";
import { Container, Paper, Typography, Box, Button } from "@mui/material";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import QRCode from "qrcode";
import CardPreview from "../components/CardPreview";

export default function GenerateQR(){
  const { id } = useParams();
  const [card, setCard] = useState(null);
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (!id) return;
    (async ()=>{
      const d = await getDoc(doc(db, "cards", id));
      if (d.exists()) setCard({ id: d.id, ...d.data() });
    })();
  }, [id]);

  const generar = async () => {
    if (!card) return;
    // payload simple: URL de la app con id del carnet
    const payload = `${window.location.origin}/card/${card.id}`;
    const url = await QRCode.toDataURL(payload);
    setQrUrl(url);
  };

  return (
    <Container maxWidth="sm" sx={{ mt:4 }}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h6">Generar QR</Typography>
        {card ? <>
          <CardPreview card={card} />
          <Box sx={{ mt:2 }}>
            <Button variant="contained" onClick={generar}>Generar QR</Button>
          </Box>
          {qrUrl && <Box sx={{ mt:2, textAlign:"center" }}>
            <img src={qrUrl} alt="qr" style={{ maxWidth: 280 }} />
            <Typography variant="caption" display="block" sx={{ mt:1 }}>{card.nombres} {card.apellidos}</Typography>
          </Box>}
        </> : <Typography>Cargando...</Typography>}
      </Paper>
    </Container>
  );
}
