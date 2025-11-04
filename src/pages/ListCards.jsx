// src/pages/ListCards.jsx
import React, { useEffect, useState } from "react";
import { Container, Paper, Typography, List, ListItem, ListItemText, IconButton, Divider } from "@mui/material";
import { db } from "../firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { Link as RouterLink } from "react-router-dom";
import QrCodeIcon from '@mui/icons-material/QrCode';

export default function ListCards(){
  const [cards, setCards] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "cards"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, snap => {
      const rows = [];
      snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
      setCards(rows);
    });
    return () => unsub();
  }, []);

  return (
    <Container maxWidth="lg" sx={{ mt:4 }}>
      <Paper sx={{ p:3 }}>
        <Typography variant="h6">Carnets</Typography>
        <List>
          {cards.map(c => (
            <React.Fragment key={c.id}>
              <ListItem
                secondaryAction={
                  <IconButton component={RouterLink} to={`/card/${c.id}`} edge="end" aria-label="qr">
                    <QrCodeIcon />
                  </IconButton>
                }>
                <ListItemText primary={`${c.nombres} ${c.apellidos}`} secondary={`Documento: ${c.documento}`} />
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
          {cards.length===0 && <Typography sx={{ mt:2 }}>No hay carnets aún</Typography>}
        </List>
      </Paper>
    </Container>
  );
}
