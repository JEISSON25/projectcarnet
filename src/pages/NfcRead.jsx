// src/pages/NfcRead.jsx
import React, { useState } from "react";
import { Container, Paper, Typography, Button, Box } from "@mui/material";
import { useWebNfc } from "../hooks/useWebNfc";

export default function NfcRead(){
  const { supported, reading, lastMessage, startScan, stopScan } = useWebNfc();
  const [status, setStatus] = useState("");

  const handleStart = async () => {
    if (!supported) return alert("Web NFC no soportado en este navegador.");
    setStatus("Escaneando... Acerca el tag al dispositivo.");
    try {
      await startScan(async (payload) => {
        setStatus("Tag leído: " + payload);
        // si es una URL de nuestra app, navegamos
        if (payload && payload.startsWith(window.location.origin)) {
          window.location.href = payload;
        }
      });
    } catch (e) {
      console.error(e);
      setStatus("Error iniciando lectura: " + e.message);
    }
  };

  const handleStop = async () => {
    await stopScan();
    setStatus("Escaneo detenido.");
  };

  return (
    <Container maxWidth="sm" sx={{ mt:4 }}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h6">Lectura NFC</Typography>
        {!supported && <Typography color="error" sx={{ mt:1 }}>Este navegador no soporta Web NFC (Chrome en Android requerido).</Typography>}
        <Box sx={{ mt:2, display:"flex", gap:2 }}>
          <Button variant="contained" onClick={handleStart} disabled={!supported || reading}>Iniciar lectura</Button>
          <Button variant="outlined" onClick={handleStop} disabled={!reading}>Detener</Button>
        </Box>
        <Typography sx={{ mt:2 }}>Estado: {status || "—"}</Typography>
        <Typography sx={{ mt:1 }}>Último mensaje: {lastMessage || "—"}</Typography>
      </Paper>
    </Container>
  );
}
