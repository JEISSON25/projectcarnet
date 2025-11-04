// src/components/TopBar.jsx
import React from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import { Link as RouterLink } from "react-router-dom";

export default function TopBar() {
  return (
    <AppBar position="static" color="transparent" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ py:2 }}>
          <Typography variant="h6" sx={{ flexGrow:1, fontWeight:700, color:"#0B5FFF" }}>
            <span style={{color:"#0B5FFF"}}>Carnet Digital </span> Institucional
          </Typography>
          <Button component={RouterLink} to="/" color="inherit">Inicio</Button>
          <Button component={RouterLink} to="/issue" color="inherit">Crear carnet</Button>
          <Button component={RouterLink} to="/list" color="inherit">Lista</Button>
          <Button component={RouterLink} to="/scan" color="inherit">Escanear</Button>
          <Button component={RouterLink} to="/scan" color="inherit">Escanear</Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
