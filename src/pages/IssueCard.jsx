// src/pages/IssueCard.jsx
import React, { useState } from "react";
import { Container, Paper, TextField, Checkbox, FormControlLabel, Button, Typography, Grid, MenuItem, Select, InputLabel, FormControl, Box } from "@mui/material";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp, doc, updateDoc } from "firebase/firestore";
import CardPreviewProfessional from "../components/CardPreviewProfessional";
import QRCode from "qrcode";
import { useNavigate } from "react-router-dom";
import { useWebNfc } from "../hooks/useWebNfc";

const ROLES = ["Estudiante", "Docente", "Auxiliar de sistemas", "Admin"];

export default function IssueCard(){
  const [documento, setDocumento] = useState("");
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [nombreProyecto, setNombreProyecto] = useState("");
  const [role, setRole] = useState("Estudiante");
  const [servicios, setServicios] = useState({
    "Apertura de aulas": false,
    "Reservar espacios": false,
    "Laboratorios": false
  });
  const [saving, setSaving] = useState(false);
  const [lastCard, setLastCard] = useState(null);
  const [qrUrl, setQrUrl] = useState("");
  const nav = useNavigate();

  const { supported: nfcSupported, writeText } = useWebNfc();

  // Servicios que solo pueden habilitar Admin o Auxiliar de sistemas
  const restrictedServices = ["Apertura de aulas", "Reservar espacios"];

  // Toggle con checkeo por rol
  const toggleServicio = (key) => {
    // Si es servicio restringido y el role NO es Admin ni Auxiliar de sistemas => no permite toggle
    if (restrictedServices.includes(key) && !(role === "Admin" || role === "Auxiliar de sistemas")) {
      return;
    }
    setServicios(prev => ({...prev, [key]: !prev[key]}));
  };

  const handleCreate = async () => {
    if (!documento || !nombres || !apellidos || !nombreProyecto) return alert("Completa los campos obligatorios.");
    setSaving(true);
    try {
      // Aplicar política de servicios de acuerdo al rol (asegurar no guardar servicios restringidos para roles no autorizados)
      const effectiveServicios = {...servicios};
      if (!(role === "Admin" || role === "Auxiliar de sistemas")) {
        // desactivar servicios restringidos por seguridad (aunque UI ya lo impida)
        restrictedServices.forEach(s => { effectiveServicios[s] = false; });
      }

      const payload = {
        documento, nombres, apellidos, nombreProyecto, role,
        servicios: effectiveServicios,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, "cards"), payload);

      // Generar URL pública para el QR (página /card/:id)
      const publicUrl = `${window.location.origin}/card/${docRef.id}`;

      // Generar QR automáticamente
      const qdata = await QRCode.toDataURL(publicUrl, { margin:1, scale:8, color: { dark:"#000000", light:"#ffffff" }});

      // Guardar publicUrl y nfcPayload
      await updateDoc(doc(db, "cards", docRef.id), {
        publicUrl,
        nfcPayload: publicUrl,
        qrGeneratedAt: serverTimestamp()
      });

      const card = { id: docRef.id, documento, nombres, apellidos, servicios: effectiveServicios, nombreProyecto, role, publicUrl };
      setLastCard(card);
      setQrUrl(qdata);

      // scroll to top / preview
      setTimeout(()=> window.scrollTo({ top: 0, behavior: "smooth" }), 200);
    } catch (e) {
      console.error(e);
      alert("Error creando el carnet: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleWriteNfc = async () => {
    if (!lastCard) return alert("Primero crea el carnet.");
    if (!nfcSupported) return alert("NFC no soportado en este navegador.");
    try {
      await writeText(lastCard.publicUrl);
      alert("Payload escrito en tag NFC con éxito.");
      // marcar en Firestore que tiene NFC escrito
      await updateDoc(doc(db, "cards", lastCard.id), { nfcWrittenAt: serverTimestamp() });
    } catch (e) {
      console.error(e);
      alert("Error escribiendo NFC: " + (e.message || e));
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt:4 }}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h5" sx={{ mb:2, fontWeight:700 }}>Crear Carnet Profesional</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField label="Número de documento" fullWidth value={documento} onChange={e=>setDocumento(e.target.value)} />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField label="Nombres" fullWidth value={nombres} onChange={e=>setNombres(e.target.value)} />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField label="Apellidos" fullWidth value={apellidos} onChange={e=>setApellidos(e.target.value)} />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel id="role-label">Rol</InputLabel>
              <Select labelId="role-label" label="Rol" value={role} onChange={e=>setRole(e.target.value)}>
                {ROLES.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField label="Nombre del proyecto" fullWidth value={nombreProyecto} onChange={e=>setNombreProyecto(e.target.value)} placeholder="Ej: Proyecto ABC" />
          </Grid>

          <Grid item xs={12}>
            <Typography sx={{ mb:1 }}>Servicios (según rol)</Typography>
            <Box sx={{ display:"flex", gap:2, flexWrap:"wrap" }}>
              <FormControlLabel
                control={<Checkbox
                  checked={servicios["Apertura de aulas"]}
                  onChange={()=>toggleServicio("Apertura de aulas")}
                  disabled={!(role === "Admin" || role === "Auxiliar de sistemas")}
                />}
                label="Apertura de aulas"
              />
              <FormControlLabel
                control={<Checkbox
                  checked={servicios["Reservar espacios"]}
                  onChange={()=>toggleServicio("Reservar espacios")}
                  disabled={!(role === "Admin" || role === "Auxiliar de sistemas")}
                />}
                label="Reservar espacios"
              />
              <FormControlLabel
                control={<Checkbox
                  checked={servicios["Laboratorios"]}
                  onChange={()=>toggleServicio("Laboratorios")}
                />}
                label="Laboratorios"
              />
            </Box>

            {/* explicación de permisos */}
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt:1 }}>
              Nota: sólo <strong>Admin</strong> y <strong>Auxiliar de sistemas</strong> pueden activar Apertura de aulas y Reservar espacios. Los Estudiantes no tienen acceso a esos servicios.
            </Typography>
          </Grid>

          <Grid item xs={12} sx={{ display:"flex", gap:2 }}>
            <Button variant="contained" onClick={handleCreate} disabled={saving}>Crear y generar QR</Button>
            <Button variant="outlined" onClick={()=>nav('/list')}>Ver lista</Button>
            <Button disabled={!lastCard || !nfcSupported} onClick={handleWriteNfc} sx={{ ml:1 }}>
              Escribir en tag NFC
            </Button>
          </Grid>
        </Grid>

        {/* Preview profesional + QR */}
        {lastCard && <CardPreviewProfessional card={lastCard} qrUrl={qrUrl} />}

        {/* Acciones rápidas */}
        {qrUrl && (
          <Grid container spacing={2} sx={{ mt:2 }}>
            <Grid item>
              <Button variant="outlined" onClick={() => {
                const a = document.createElement("a");
                a.href = qrUrl;
                a.download = `QR_${lastCard.documento}.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
              }}>Descargar QR</Button>
            </Grid>
            <Grid item>
              <Button variant="contained" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/card/${lastCard.id}`); alert("URL copiada"); }}>
                Copiar URL pública
              </Button>
            </Grid>
          </Grid>
        )}
      </Paper>
    </Container>
  );
}
