const express = require('express');
const app = express();

app.use(express.json());

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError) {
        return res.status(400).json({ error: 'Invalid JSON format' });
    }
    next();
});

const dotenv = require('dotenv');
dotenv.config();

const { PrismaClient } = require('@prisma/client');
const prismaClient = new PrismaClient();

const PORT = process.env.PORT || 3000;

const testConnection = async () => {
    try {
        await prismaClient.$connect();
        console.log('Connected to database');
    } catch (error) {
        console.error('Error connecting to database:', error);
        process.exit(1);
    }
};


app.post('/products', async (req, res) => {
    try {
        console.log('Received product data:', req.body);

        const product = await prismaClient.product.create({
            data: req.body
        })
        // const product = await prismaClient.product.create({
        //     data: req.body
        // });

        res.status(201).json(product);
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

//my update product endpoint.

app.put('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const { id: _, ...data } = req.body; 

        const updatedProduct = await prismaClient.product.update({
            where: { id: Number(id) },
            data
        });

        res.json(updatedProduct);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});
//my delete product endpoint.

app.delete('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;  
        const deletedProduct = await prismaClient.product.delete({
            where: { id: Number(id) }
        });
        res.json(deletedProduct);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

app.get('/products', async (req, res) => {
    try {
        const products = await prismaClient.product.findMany();
        res.json(products);
    } catch (error) {
        console.error('Error retrieving products:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});


const startServer = async () => {
    await testConnection();

    app.listen(PORT, () => {
        console.log(`Server is live on port ${PORT}`);
    });
};

startServer();