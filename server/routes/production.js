import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Sample production logs
const productionLogs = [
  { id: '1', pcbId: 'PCB-001', quantity: 100, createdAt: '2024-02-10T10:00:00Z', consumption: [{ component: 'Resistor 10K', quantity: 500 }, { component: 'Capacitor 100uF', quantity: 200 }] },
  { id: '2', pcbId: 'PCB-002', quantity: 50, createdAt: '2024-02-11T14:30:00Z', consumption: [{ component: 'IC ATmega328', quantity: 50 }, { component: 'Crystal 16MHz', quantity: 50 }] },
  { id: '3', pcbId: 'PCB-003', quantity: 75, createdAt: '2024-02-12T09:15:00Z', consumption: [{ component: 'LED Red 5mm', quantity: 300 }, { component: 'Transistor BC547', quantity: 150 }] },
  { id: '4', pcbId: 'PCB-001', quantity: 200, createdAt: '2024-02-13T11:00:00Z', consumption: [{ component: 'Resistor 10K', quantity: 1000 }, { component: 'Capacitor 100uF', quantity: 400 }] },
  { id: '5', pcbId: 'PCB-004', quantity: 25, createdAt: '2024-02-14T16:00:00Z', consumption: [{ component: 'Voltage Regulator 7805', quantity: 25 }, { component: 'Inductor 10uH', quantity: 50 }] },
];

// BOM mapping (PCB to components)
const bomMapping = {
  'PCB-001': [
    { componentName: 'Resistor 10K', quantityPerUnit: 5 },
    { componentName: 'Capacitor 100uF', quantityPerUnit: 2 },
  ],
  'PCB-002': [
    { componentName: 'IC ATmega328', quantityPerUnit: 1 },
    { componentName: 'Crystal 16MHz', quantityPerUnit: 1 },
  ],
  'PCB-003': [
    { componentName: 'LED Red 5mm', quantityPerUnit: 4 },
    { componentName: 'Transistor BC547', quantityPerUnit: 2 },
  ],
  'PCB-004': [
    { componentName: 'Voltage Regulator 7805', quantityPerUnit: 1 },
    { componentName: 'Inductor 10uH', quantityPerUnit: 2 },
  ],
};

// Record production (CORE FEATURE)
router.post('/', authMiddleware, (req, res) => {
  const { pcbId, quantity } = req.body;

  if (!pcbId || !quantity) {
    return res.status(400).json({ message: 'pcbId and quantity are required' });
  }

  // Get BOM for this PCB
  const bom = bomMapping[pcbId] || [
    { componentName: 'Generic Component', quantityPerUnit: 1 },
  ];

  // Calculate consumption
  const consumption = bom.map((item) => ({
    componentName: item.componentName,
    quantity: item.quantityPerUnit * quantity,
  }));

  // Create production record
  const production = {
    id: String(productionLogs.length + 1),
    pcbId,
    quantity,
    createdAt: new Date().toISOString(),
    consumption,
  };

  productionLogs.push(production);

  res.status(201).json({
    message: 'Production recorded successfully',
    production,
    consumption,
  });
});

// Get production logs
router.get('/', authMiddleware, (req, res) => {
  res.json({ data: productionLogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
});

export default router;
