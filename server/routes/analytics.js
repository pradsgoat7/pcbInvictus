import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Consumption over time
router.get('/consumption', authMiddleware, (req, res) => {
  const data = [
    { date: '2024-02-08', value: 1200 },
    { date: '2024-02-09', value: 1500 },
    { date: '2024-02-10', value: 1800 },
    { date: '2024-02-11', value: 1400 },
    { date: '2024-02-12', value: 2100 },
    { date: '2024-02-13', value: 1900 },
    { date: '2024-02-14', value: 2300 },
  ];
  res.json({ data });
});

// Top consumed components
router.get('/top-components', authMiddleware, (req, res) => {
  const data = [
    { name: 'Resistor 10K', count: 15000 },
    { name: 'Capacitor 100uF', count: 8000 },
    { name: 'LED Red 5mm', count: 6500 },
    { name: 'Transistor BC547', count: 4200 },
    { name: 'IC ATmega328', count: 3500 },
    { name: 'Crystal 16MHz', count: 2800 },
  ];
  res.json({ data });
});

// Production summary
router.get('/production-summary', authMiddleware, (req, res) => {
  const data = [
    { date: '2024-02-08', count: 150 },
    { date: '2024-02-09', count: 200 },
    { date: '2024-02-10', count: 175 },
    { date: '2024-02-11', count: 225 },
    { date: '2024-02-12', count: 180 },
    { date: '2024-02-13', count: 275 },
    { date: '2024-02-14', count: 250 },
  ];
  res.json({ data });
});

// Low stock analytics
router.get('/low-stock', authMiddleware, (req, res) => {
  const data = [
    { name: 'LED Red 5mm', currentStock: 0, minimumStock: 500, partNumber: 'LED-RED-5MM', unit: 'pcs', supplier: 'DigiKey' },
    { name: 'IC ATmega328', currentStock: 150, minimumStock: 200, partNumber: 'IC-ATMEGA-001', unit: 'pcs', supplier: 'Arrow' },
    { name: 'Transistor BC547', currentStock: 300, minimumStock: 400, partNumber: 'TR-BC547-001', unit: 'pcs', supplier: 'Mouser' },
    { name: 'Voltage Regulator 7805', currentStock: 100, minimumStock: 150, partNumber: 'VR-7805-001', unit: 'pcs', supplier: 'DigiKey' },
  ];
  res.json({ data });
});

export default router;
