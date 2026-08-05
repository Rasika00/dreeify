-- Clear existing data
DELETE FROM Inventory;
DELETE FROM Products;
DELETE FROM Categories;

-- Reset auto-increment counters
DELETE FROM sqlite_sequence WHERE name IN ('Inventory', 'Products', 'Categories');

-- Insert Categories
INSERT INTO Categories (name, description) VALUES
('Tops', 'T-shirts, blouses, and shirts'),
('Bottoms', 'Pants, jeans, and skirts'),
('Outerwear', 'Jackets, coats, and hoodies');

-- Insert Products
INSERT INTO Products (category_id, name, description, price) VALUES
(1, 'Classic White T-Shirt', 'A timeless cotton white t-shirt.', 2500.00),
(1, 'Silk Blouse', 'Elegant black silk blouse.', 5500.00),
(2, 'Blue Denim Jeans', 'Straight fit blue jeans.', 6000.00),
(2, 'Pleated Skirt', 'Knee-length pleated skirt.', 4500.00),
(3, 'Leather Jacket', 'Genuine leather biker jacket.', 15000.00);

-- Insert Inventory
INSERT INTO Inventory (product_id, size, color, stock_quantity) VALUES
(1, 'S', 'White', 20),
(1, 'M', 'White', 35),
(1, 'L', 'White', 15),
(2, 'S', 'Black', 10),
(2, 'M', 'Black', 15),
(3, '30', 'Blue', 25),
(3, '32', 'Blue', 30),
(3, '34', 'Blue', 20),
(4, 'S', 'Beige', 15),
(4, 'M', 'Beige', 10),
(5, 'M', 'Black', 5),
(5, 'L', 'Black', 8);
