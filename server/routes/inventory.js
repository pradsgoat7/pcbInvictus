import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Sample component data
const components = [
  { id: '1', name: 'Resistor 10K', partNumber: 'RES-10K-001', currentStock: 5000, minimumStock: 1000, unit: 'pcs', location: 'A1', supplier: 'DigiKey' },
  { id: '2', name: 'Capacitor 100uF', partNumber: 'CAP-100UF-001', currentStock: 800, minimumStock: 500, unit: 'pcs', location: 'A2', supplier: 'Mouser' },
  { id: '3', name: 'IC ATmega328', partNumber: 'IC-ATMEGA-001', currentStock: 150, minimumStock: 200, unit: 'pcs', location: 'B1', supplier: 'Arrow' },
  { id: '4', name: 'LED Red 5mm', partNumber: 'LED-RED-5MM', currentStock: 0, minimumStock: 500, unit: 'pcs', location: 'A3', supplier: 'DigiKey' },
  { id: '5', name: 'Transistor BC547', partNumber: 'TR-BC547-001', currentStock: 300, minimumStock: 400, unit: 'pcs', location: 'B2', supplier: 'Mouser' },
  { id: '6', name: 'Crystal 16MHz', partNumber: 'XTAL-16MHZ', currentStock: 450, minimumStock: 200, unit: 'pcs', location: 'C1', supplier: 'Arrow' },
  { id: '7', name: 'Voltage Regulator 7805', partNumber: 'VR-7805-001', currentStock: 100, minimumStock: 150, unit: 'pcs', location: 'C2', supplier: 'DigiKey' },
  { id: '8', name: 'Inductor 10uH', partNumber: 'IND-10UH-001', currentStock: 600, minimumStock: 300, unit: 'pcs', location: 'D1', supplier: 'Mouser' },
];

// Stock movements history
const movements = [
  { id: '1', componentId: '1', componentName: 'Resistor 10K', type: 'in', quantity: 1000, reason: 'Purchase order #1234', createdAt: '2024-02-10T10:00:00Z' },
  { id: '2', componentId: '3', componentName: 'IC ATmega328', type: 'out', quantity: 50, reason: 'Production PCB-001', createdAt: '2024-02-11T14:30:00Z' },
  { id: '3', componentId: '2', componentName: 'Capacitor 100uF', type: 'out', quantity: 200, reason: 'Production PCB-002', createdAt: '2024-02-12T09:15:00Z' },
  { id: '4', componentId: '4', componentName: 'LED Red 5mm', type: 'out', quantity: 500, reason: 'Production PCB-003', createdAt: '2024-02-13T11:00:00Z' },
  { id: '5', componentId: '6', componentName: 'Crystal 16MHz', type: 'in', quantity: 250, reason: 'Purchase order #1235', createdAt: '2024-02-14T16:00:00Z' },
];

// Get all components (also used for /api/components)
router.get('/', authMiddleware, (req, res) => {
  res.json({ data: components });
});

// Get inventory snapshot
router.get('/', authMiddleware, (req, res) => {
  res.json({ data: components });
});

// Get low stock components
router.get('/low-stock', authMiddleware, (req, res) => {
  const lowStock = components.filter((c) => c.currentStock <= c.minimumStock);
  res.json({ data: lowStock });
});

// Update stock manually
router.post('/update', authMiddleware, (req, res) => {
  const { componentId, quantity, type, reason } = req.body;

  const component = components.find((c) => c.id === componentId);
  if (!component) {
    return res.status(404).json({ message: 'Component not found' });
  }

  if (type === 'add') {
    component.currentStock += quantity;
  } else if (type === 'remove') {
    if (component.currentStock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    component.currentStock -= quantity;
  }

  // Record movement
  movements.push({
    id: String(movements.length + 1),
    componentId,
    componentName: component.name,
    type: type === 'add' ? 'in' : 'out',
    quantity,
    reason: reason || `Manual ${type}`,
    createdAt: new Date().toISOString(),
  });

  res.json({ message: 'Stock updated successfully', component });
});

// Get stock movements
router.get('/movements', authMiddleware, (req, res) => {
  res.json({ data: movements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
});

export default router;
