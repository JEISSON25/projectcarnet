// src/pages/CardPublic.jsx
import React, { useEffect, useState } from "react";
import { Container, Paper, Typography, CircularProgress, Box, Button } from "@mui/material";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import CardPreviewProfessional from "../components/CardPreviewProfessional";
import QRCode from "qrcode";

export default function CardPublic(){
  const { id } = useParams();
  const [card, setCard] = useState(undefined);
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (!id) return;
    (async ()=>{
      const d = await getDoc(doc(db, "cards", id));
      if (d.exists()){
        const data = d.data();
        setCard({ id: d.id, ...data });
        const publicUrl = `${window.location.origin}/card/${d.id}`;
        const q = await QRCode.toDataURL(publicUrl, { margin:1, scale:8 });
        setQrUrl(q);
      } else {
        setCard(null);
      }
    })();
  }, [id]);

  if (card === undefined) {
    return (
      <Container maxWidth="sm" sx={{ mt:6 }}>
        <Paper sx={{ p:4, textAlign:"center" }}>
          <Typography variant="h6">Cargando...</Typography>
          <CircularProgress sx={{ mt:2 }} />
        </Paper>
      </Container>
    );
  }

  if (!card) {
    return (
      <Container maxWidth="sm" sx={{ mt:6 }}>
        <Paper sx={{ p:4, textAlign:"center" }}>
          <Typography variant="h6">Carnet no encontrado</Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt:6 }}>
      <CardPreviewProfessional card={card} qrUrl={qrUrl} />
      <Box sx={{ mt:2, textAlign:"center" }}>
        <Typography variant="body2" color="text.secondary">Presenta este QR o tag NFC para verificar el acceso a los servicios.</Typography>
        <Button sx={{ mt:1 }} variant="outlined" onClick={() => window.print()}>Imprimir</Button>
      </Box>
    </Container>
  );
}
