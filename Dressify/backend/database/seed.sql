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

-- Insert Inventory (3 colors per product)
INSERT INTO Inventory (product_id, size, color, stock_quantity) VALUES
(1, 'S', 'White', 20),
(1, 'M', 'White', 35),
(1, 'L', 'White', 15),
(1, 'S', 'Black', 14),
(1, 'M', 'Black', 22),
(1, 'L', 'Black', 12),
(1, 'S', 'Grey', 10),
(1, 'M', 'Grey', 18),
(1, 'L', 'Grey', 9),
(2, 'S', 'Black', 10),
(2, 'M', 'Black', 15),
(2, 'L', 'Black', 8),
(2, 'S', 'Crimson', 9),
(2, 'M', 'Crimson', 12),
(2, 'L', 'Crimson', 6),
(2, 'S', 'White', 11),
(2, 'M', 'White', 14),
(2, 'L', 'White', 7),
(3, '30', 'Blue', 25),
(3, '32', 'Blue', 30),
(3, '34', 'Blue', 20),
(3, '30', 'Black', 14),
(3, '32', 'Black', 18),
(3, '34', 'Black', 12),
(3, '30', 'Grey', 10),
(3, '32', 'Grey', 15),
(3, '34', 'Grey', 9),
(4, 'S', 'Beige', 15),
(4, 'M', 'Beige', 10),
(4, 'L', 'Beige', 8),
(4, 'S', 'Black', 12),
(4, 'M', 'Black', 14),
(4, 'L', 'Black', 9),
(4, 'S', 'Crimson', 7),
(4, 'M', 'Crimson', 11),
(4, 'L', 'Crimson', 6),
(5, 'M', 'Black', 5),
(5, 'L', 'Black', 8),
(5, 'XL', 'Black', 4),
(5, 'M', 'Brown', 6),
(5, 'L', 'Brown', 9),
(5, 'XL', 'Brown', 5),
(5, 'M', 'Crimson', 4),
(5, 'L', 'Crimson', 7),
(5, 'XL', 'Crimson', 3);
