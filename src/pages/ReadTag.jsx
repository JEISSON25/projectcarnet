// src/pages/ReadTag.jsx
import React from "react";
import { useWebNfc } from "../hooks/useWebNfc";
import { Container, Paper, Typography, Button } from "@mui/material";
import { db } from "../firebase";
import { doc, getDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function ReadTag() {
  const { supported, startScan, stopScan, lastMessage } = useWebNfc();

  async function handleStart() {
    try {
      await startScan(async (payload) => {
        // espera payload = tokenId (o tokenUrl)
        const urlParams = new URLSearchParams((payload.split('?')[1] || ''));
        const tokenId = urlParams.get('tid') || payload;
        const sig = urlParams.get('sig') || null;

        // valida token en Firestore
        const tokenDoc = await getDoc(doc(db, 'nfcTokens', tokenId));
        let result = "No válido";
        if (tokenDoc.exists()) {
          const data = tokenDoc.data();
          // si quieres, verifica signature match (también puedes pedir verificación a Cloud Function)
          if (sig && data.signature === sig) {
            result = "Válido — tarjeta activa";
          } else {
            result = "Token encontrado — verificar firma en servidor";
          }
          // guarda el scan
          await addDoc(collection(db, 'scans'), {
            tokenId, payload, result, scannedAt: serverTimestamp()
          });
        } else {
          await addDoc(collection(db, 'scans'), {
            tokenId, payload, result: 'no encontrado', scannedAt: serverTimestamp()
          });
        }
      });
    } catch (e) {
      alert("Error al iniciar NFC: " + e.message);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ mt:4 }}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h6">Escanear tag NFC</Typography>
        {!supported && <Typography color="error">Web NFC no soportado en este navegador.</Typography>}
        <Button onClick={handleStart} sx={{ mt:2 }}>Iniciar escaneo</Button>
        <Typography sx={{ mt:2 }}>Último payload: {lastMessage || "—"}</Typography>
      </Paper>
    </Container>
  );
}
