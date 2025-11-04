// src/hooks/useWebNfc.js
import { useEffect, useRef, useState } from "react";

export function useWebNfc() {
  const [supported, setSupported] = useState(false);
  const [reading, setReading] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const readerRef = useRef(null);

  useEffect(() => {
    // Detección simple
    setSupported(typeof window !== "undefined" && "NDEFReader" in window);
  }, []);

  // Start scanning (calls onRead(payload) when reading)
  async function startScan(onRead) {
    if (!supported) throw new Error("Web NFC no soportado en este navegador.");
    try {
      const ndef = new NDEFReader();
      await ndef.scan();
      setReading(true);
      readerRef.current = ndef;

      ndef.onreadingerror = () => {
        console.warn("Error leyendo NFC");
      };

      ndef.onreading = (event) => {
        // concatenar records de texto
        const decoder = new TextDecoder();
        const parts = Array.from(event.message.records).map(r => {
          try { return decoder.decode(r.data); } catch { return null; }
        }).filter(Boolean);
        const payload = parts.join("|") || null;
        setLastMessage(payload);
        if (onRead) onRead(payload, event);
      };
    } catch (err) {
      setReading(false);
      throw err;
    }
  }

  async function stopScan() {
    if (readerRef.current && readerRef.current.cancel) {
      try {
        await readerRef.current.cancel();
      } catch (e) { /* ignore */ }
    }
    setReading(false);
    readerRef.current = null;
  }

  // Write text (payload can be string or URL)
  async function writeText(payload) {
    if (!supported) throw new Error("Web NFC no soportado en este navegador.");
    try {
      const ndef = new NDEFReader();
      await ndef.write({ records: [{ recordType: "text", data: payload }] });
      return true;
    } catch (err) {
      throw err;
    }
  }

  return { supported, reading, lastMessage, startScan, stopScan, writeText };
}
