// src/pages/Home.jsx
import React from "react";
import { Container, Typography, Paper, Button, Stack } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function Home(){
  return (
    <Container maxWidth="md" sx={{ mt:6 }}>
      <Paper sx={{ p:4 }}>
        <Typography variant="h4">Sistema de Carnet - QR</Typography>
        <Typography sx={{ mt:2 }}>
          Registra un usuario por su documento, habilita los servicios que necesites y genera el carnet con QR.
        </Typography>
        <Stack direction="row" spacing={2} sx={{ mt:3 }}>
          <Button variant="contained" component={RouterLink} to="/issue">Crear carnet</Button>
          <Button variant="outlined" component={RouterLink} to="/list">Ver carnets</Button>
        </Stack>
      </Paper>
    </Container>
  );
}
