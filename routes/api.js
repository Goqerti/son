// routes/api.js

const express = require('express');
const router = express.Router();
const fileStore = require('../services/fileStore'); // Capital GET üçün lazımdır

// --- CONTROLLER-LƏRİN İMPORT EDİLMƏSİ ---
const userController = require('../controllers/userController');
const permissionController = require('../controllers/permissionController');
const orderController = require('../controllers/orderController');
const musicController = require('../controllers/musicController');
const expenseController = require('../controllers/expenseController');
const partnerController = require('../controllers/partnerController');
const inventoryController = require('../controllers/inventoryController');
const transportController = require('../controllers/transportController');
const dashboardController = require('../controllers/dashboardController');
const taskController = require('../controllers/taskController');
const rentacarController = require('../controllers/rentacarController');
const recycleBinController = require('../controllers/recycleBinController');

// --- MIDDLEWARE ---
const authMiddleware = require('../middleware/authMiddleware');
const { requireLogin, requireOwnerRole, requireFinanceOrOwner } = authMiddleware;

// ============================================================
// 1. PUBLIC ROUTES (Giriş tələb etməyən marşrutlar)
// ============================================================

router.post('/verify-owner', userController.verifyOwner);
router.post('/users/create', userController.createUser);
router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password', userController.resetPassword);

// Şifrə ilə istifadəçi və icazə əməliyyatları
router.post('/users/get-by-password', userController.getUsersByPassword);
router.put('/users/update-by-password/:usernameToUpdate', userController.updateUserByPassword);
router.post('/permissions/get-by-password', permissionController.getPermissionsByPassword);
router.put('/permissions/save-by-password', permissionController.savePermissionsByPassword);


// ============================================================
// 2. AUTHENTICATED ROUTES (Giriş tələb edən marşrutlar)
// ============================================================

router.use(requireLogin);

// --- USER & PERMISSIONS ---
router.get('/user/me', userController.getCurrentUser);
router.get('/user/permissions', permissionController.getUserPermissions);
router.get('/permissions', requireOwnerRole, permissionController.getAllPermissions);
router.put('/permissions', requireOwnerRole, permissionController.updateAllPermissions);

// --- USER MANAGEMENT (OWNER ONLY) ---
router.get('/users', requireOwnerRole, userController.getAllUsers);
router.put('/users/:username', requireOwnerRole, userController.updateUser);
router.delete('/users/:username', requireOwnerRole, userController.deleteUser);

// --- ORDERS (SİFARİŞLƏR) ---
router.get('/orders', orderController.getAllOrders);
router.post('/orders', orderController.createOrder);
router.put('/orders/:satisNo', orderController.updateOrder);
router.delete('/orders/:satisNo', orderController.deleteOrder);
router.put('/orders/:satisNo/note', orderController.updateOrderNote);
router.get('/orders/search/rez/:rezNomresi', orderController.searchOrderByRezNo);
router.put('/orders/:satisNo/confirmation', orderController.updateHotelConfirmation);

// --- ARXİV SİSTEMİ ---
router.get('/orders/archive', orderController.getArchivedOrders);
router.post('/orders/archive-bulk', orderController.archiveMultipleOrders);
router.post('/orders/archive/:satisNo', orderController.archiveOrder);
router.post('/orders/restore/:satisNo', orderController.restoreOrderFromArchive);

// --- HESABATLAR ---
router.get('/reservations', orderController.getReservations);
router.get('/reports', orderController.getReports);
router.get('/reports/by-company', orderController.getOrdersByCompany);
router.get('/debts', orderController.getDebts);
router.get('/notifications', orderController.getNotifications);

// --- EXPENSES (XƏRCLƏR & KAPİTAL) ---
router.get('/expenses', requireFinanceOrOwner, expenseController.getAllExpenses);
router.post('/expenses', requireFinanceOrOwner, expenseController.createExpense);
router.put('/expenses/:id', requireFinanceOrOwner, expenseController.updateExpense);
router.delete('/expenses/:id', requireFinanceOrOwner, expenseController.deleteExpense);
router.get('/expenses/filter', requireFinanceOrOwner, expenseController.getFilteredExpenses);

// Kapital (Dashboard controller istifadə edir)
router.get('/capital', requireFinanceOrOwner, (req, res) => {
    // Controllerdə getCapital yoxdur, birbaşa fileStore-dan oxuyuruq
    res.json(fileStore.getCapital());
});
router.post('/capital', requireFinanceOrOwner, dashboardController.updateCapital);

// --- INVENTORY (İNVENTAR) ---
router.get('/inventory', requireFinanceOrOwner, inventoryController.getAllItems);
router.post('/inventory', requireFinanceOrOwner, inventoryController.createItem);
router.put('/inventory/:id', requireFinanceOrOwner, inventoryController.updateItem);
router.delete('/inventory/:id', requireFinanceOrOwner, inventoryController.deleteItem);

// --- TRANSPORT ---
// TransportController funksiya adları: getAllPackages, createPackage...
router.get('/transport', transportController.getAllPackages);
router.post('/transport', transportController.createPackage);
router.put('/transport/:id', transportController.updatePackage);
router.delete('/transport/:id', transportController.deletePackage);

// --- RENT A CAR ---
// RentacarController funksiya adları: listCars, createCar...
router.get('/rentacar', rentacarController.listCars);
router.post('/rentacar', rentacarController.createCar);
router.put('/rentacar/:id', rentacarController.updateCar);
router.delete('/rentacar/:id', rentacarController.deleteCar);
// Rezervasiyalar
router.get('/rentacar/reservations', rentacarController.listReservations);
router.post('/rentacar/reservations', rentacarController.createReservation);
router.put('/rentacar/reservations/:id', rentacarController.updateReservation);
router.delete('/rentacar/reservations/:id', rentacarController.deleteReservation);

// --- TASKS (TAPŞIRIQLAR) ---
// TaskController funksiya adları: getTasks, createTask...
router.get('/tasks', taskController.getTasks);
router.post('/tasks', taskController.createTask); // Düzəliş: addTask yox, createTask
router.delete('/tasks/:id', taskController.deleteTask);
router.put('/tasks/:taskId/status', taskController.updateTaskStatus); 
// Qeyd: updateTask funksiyası controllerdə yoxdur, ona görə generic PUT sildik

// --- PARTNERS (TƏRƏFDAŞLAR) ---
// PartnerController funksiya adları: getAllPartners, createPartner...
router.get('/partners', partnerController.getAllPartners);
router.post('/partners', partnerController.createPartner);
router.put('/partners/:id', partnerController.updatePartner);
router.delete('/partners/:id', partnerController.deletePartner);

// --- DASHBOARD (STATİSTİKA) ---
router.get('/dashboard/stats', dashboardController.getSummary); // Düzəliş: getStats yox, getSummary

// --- RECYCLE BIN (ZİBİL QABI) ---
router.get('/recycle-bin', recycleBinController.getDeletedItems);
router.post('/recycle-bin/restore/order/:satisNo', recycleBinController.restoreOrder);
router.post('/recycle-bin/restore/expense/:id', recycleBinController.restoreExpense);

// --- MUSIC ---
router.get('/music/play', musicController.playSong);

module.exports = router;