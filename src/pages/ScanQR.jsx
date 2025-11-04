// src/pages/ScanQR.jsx
import React, { useEffect, useRef, useState } from "react";
import { Container, Paper, Typography, Button } from "@mui/material";
import { Html5Qrcode } from "html5-qrcode";
import { db } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function ScanQR(){
  const [last, setLast] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().then(()=>scannerRef.current.clear()).catch(()=>{});
      }
    };
  }, []);

  const start = async () => {
    try {
      const html5QrCode = new Html5Qrcode("qr-reader");
      scannerRef.current = html5QrCode;
      const cameras = await Html5Qrcode.getCameras();
      const camId = cameras && cameras.length ? cameras[0].id : null;
      await html5QrCode.start(
        camId,
        { fps: 10, qrbox: 250 },
        async (decodedText) => {
          setLast(decodedText);
          // registrar scan
          await addDoc(collection(db, "scans"), { payload: decodedText, createdAt: serverTimestamp() });
          // navegar a la url decodeada si es de tu dominio
          if (decodedText.startsWith(window.location.origin)) {
            window.location.href = decodedText;
          }
        }
      );
    } catch (e) {
      console.error(e);
      alert("Error iniciando escáner: " + e.message);
    }
  };

  const stop = () => {
    if (scannerRef.current) {
      scannerRef.current.stop().then(()=>scannerRef.current.clear()).catch(()=>{});
      scannerRef.current = null;
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt:4 }}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h6">Escanear QR</Typography>
        <Typography variant="body2" sx={{ mb:2 }}>Permite el acceso a la cámara cuando el navegador lo pida. Requiere https en producción.</Typography>
        <div id="qr-reader" style={{ width: "100%" }} />
        <Button variant="contained" onClick={start} sx={{ mt:2, mr:1 }}>Iniciar</Button>
        <Button variant="outlined" onClick={stop} sx={{ mt:2 }}>Detener</Button>
        <Typography sx={{ mt:2 }}>Último: {last || "—"}</Typography>
      </Paper>
    </Container>
  );
}
