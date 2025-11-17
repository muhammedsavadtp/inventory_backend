const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const productRoutes = require('./routes/products');
const transactionRoutes = require('./routes/transactions');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB database connection established successfully'))
    .catch(err => console.log(err));

app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);

app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});
