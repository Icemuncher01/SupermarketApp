// Import required modules
const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const multer = require('multer');   // <-- NEW

const app = express();

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));

// MySQL connection
const db = mysql.createConnection({
    host: 'c237-yewyih-mysql.mysql.database.azure.com',
    user: 'c237_006',
    password: 'c237006@2026!',
    database: 'c237_006_l20_team1',
    ssl: { rejectUnauthorized: false }
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err.message);
        return;
    }
    console.log('Connected to MySQL!');
});

// =======================
// MULTER SETUP
// =======================
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images'); // save files here
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname); // keep original filename
    }
});
const upload = multer({ storage: storage });

// =======================
// HOME PAGE
// =======================
app.get('/', (req, res) => {
    const sql = 'SELECT productId, productName, quantity, CAST(price AS DOUBLE) AS price, image FROM products';
    db.query(sql, (error, results) => {
        if (error) {
            console.error(error);
            return res.send('Error retrieving products');
        }
        res.render('index', { products: results });
    });
});

// =======================
// VIEW PRODUCT
// =======================
app.get('/product/:id', (req, res) => {
    const productId = req.params.id;
    const sql = 'SELECT productId, productName, quantity, CAST(price AS DOUBLE) AS price, image FROM products WHERE productId = ?';
    db.query(sql, [productId], (error, results) => {
        if (error) return res.send('Error retrieving product');
        if (results.length > 0) {
            res.render('product', { product: results[0] });
        } else {
            res.send('Product not found');
        }
    });
});

// =======================
// ADD PRODUCT
// =======================
app.get('/addProduct', (req, res) => {
    res.render('addProduct');
});

app.post('/addProduct', upload.single('image'), (req, res) => {
    const { name, quantity, price } = req.body;
    let image = null;
    if (req.file) {
        image = req.file.filename;
    }
    const sql = 'INSERT INTO products (productName, quantity, price, image) VALUES (?, ?, ?, ?)';
    db.query(sql, [name, quantity, price, image], (error) => {
        if (error) {
            console.error(error);
            return res.send('Error adding product');
        }
        res.redirect('/');
    });
});

// =======================
// EDIT PRODUCT
// =======================
app.get('/editProduct/:id', (req, res) => {
    const productId = req.params.id;
    const sql = 'SELECT productId, productName, quantity, CAST(price AS DOUBLE) AS price, image FROM products WHERE productId = ?';
    db.query(sql, [productId], (error, results) => {
        if (error) return res.send('Error retrieving product');
        if (results.length > 0) {
            res.render('editProduct', { product: results[0] });
        } else {
            res.send('Product not found');
        }
    });
});

app.post('/editProduct/:id', upload.single('image'), (req, res) => {
    const productId = req.params.id;
    const { name, quantity, price, currentImage } = req.body;
    let image = currentImage;
    if (req.file) {
        image = req.file.filename;
    }
    const sql = 'UPDATE products SET productName = ?, quantity = ?, price = ?, image = ? WHERE productId = ?';
    db.query(sql, [name, quantity, price, image, productId], (error) => {
        if (error) {
            console.error(error);
            return res.send('Error updating product');
        }
        res.redirect('/');
    });
});

// =======================
// DELETE PRODUCT
// =======================
app.get('/deleteProduct/:id', (req, res) => {
    const productId = req.params.id;
    const sql = 'DELETE FROM products WHERE productId = ?';
    db.query(sql, [productId], (error) => {
        if (error) {
            console.error(error);
            return res.send('Error deleting product');
        }
        res.redirect('/');
    });
});

// =======================
// START SERVER
// =======================
app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
