// src/components/CardPreview.jsx
import React from "react";
import { Paper, Typography, Chip, Box } from "@mui/material";

export default function CardPreview({ card }) {
  if (!card) return null;
  return (
    <Paper sx={{ p:2 }}>
      <Typography variant="h6">{card.nombres} {card.apellidos}</Typography>
      <Typography variant="body2">Documento: {card.documento}</Typography>
      <Box sx={{ mt:1, display:"flex", gap:1, flexWrap:"wrap" }}>
        {card.servicios && Object.entries(card.servicios).map(([k,v]) => v && <Chip key={k} label={k} />)}
      </Box>
    </Paper>
  );
}
