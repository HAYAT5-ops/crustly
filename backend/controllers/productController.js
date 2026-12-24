
const pool = require("../config/db");

// GET ALL AVAILABLE PRODUCTS (CUSTOMER)
const getProducts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         p.id,
         p.name,
         p.description,
         p.price,
         p.image_url,
         p.is_available,
         p.is_featured,
         p.category_id,
         c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_available = TRUE
         AND p.is_deleted = FALSE
       ORDER BY p.created_at DESC`
    );

    res.json({
      message: "Products retrieved successfully!",
      products: result.rows
    });
  } catch (error) {
    console.error("Get products error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving products."
    });
  }
};

// GET ALL PRODUCTS (ADMIN - AVAILABLE AND UNAVAILABLE)
const getAllAdminProducts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         p.id,
         p.name,
         p.description,
         p.price,
         p.image_url,
         p.is_available,
         p.is_featured,
         p.category_id,
         c.name AS category_name,
         p.created_at,
         p.updated_at
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_deleted = FALSE
       ORDER BY p.created_at DESC`
    );

    res.json({
      message: "All products retrieved successfully!",
      totalProducts: result.rows.length,
      products: result.rows
    });
  } catch (error) {
    console.error("Get all admin products error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving products."
    });
  }
};

// GET PRODUCT BY ID (CUSTOMER)
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
         p.id,
         p.name,
         p.description,
         p.price,
         p.image_url,
         p.is_available,
         p.is_featured,
         p.category_id,
         c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1
         AND p.is_available = TRUE
         AND p.is_deleted = FALSE`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.json({
      message: "Product retrieved successfully!",
      product: result.rows[0]
    });
  } catch (error) {
    console.error("Get product error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving product."
    });
  }
};

// ADMIN: CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image_url,
      category_id,
      is_available = true,
      is_featured = false
    } = req.body;

    if (!name || price === undefined || !category_id) {
      return res.status(400).json({
        message: "Name, price, and category are required."
      });
    }

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Product name must be valid text."
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        message: "Price must be a positive number."
      });
    }

    if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
      return res.status(400).json({
        message: "Please provide a valid category ID."
      });
    }

    const categoryResult = await pool.query(
      "SELECT id FROM categories WHERE id = $1",
      [category_id]
    );

    if (categoryResult.rows.length === 0) {
      return res.status(404).json({
        message: "Category not found."
      });
    }

    const result = await pool.query(
      `INSERT INTO products
        (name, description, price, image_url, category_id, is_available, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        name.trim(),
        description || null,
        Number(price),
        image_url || null,
        Number(category_id),
        is_available,
        is_featured
      ]
    );

    res.status(201).json({
      message: "Product created successfully!",
      product: result.rows[0]
    });
  } catch (error) {
    console.error("Create product error:", error.message);

    res.status(500).json({
      message: "Server error while creating product."
    });
  }
};

// ADMIN: UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      price,
      image_url,
      category_id,
      is_available,
      is_featured
    } = req.body;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({
        message: "Product name must be valid text."
      });
    }

    const existingProduct = await pool.query(
      "SELECT id FROM products WHERE id = $1 AND is_deleted = FALSE",
      [id]
    );

    if (existingProduct.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) <= 0)
    ) {
      return res.status(400).json({
        message: "Price must be a positive number."
      });
    }

    if (category_id !== undefined) {
      if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
        return res.status(400).json({
          message: "Invalid category ID."
        });
      }

      const categoryResult = await pool.query(
        "SELECT id FROM categories WHERE id = $1",
        [category_id]
      );

      if (categoryResult.rows.length === 0) {
        return res.status(404).json({
          message: "Category not found."
        });
      }
    }

    const result = await pool.query(
      `UPDATE products
       SET
         name = COALESCE($1, name),
         description = COALESCE($2, description),
         price = COALESCE($3, price),
         image_url = COALESCE($4, image_url),
         category_id = COALESCE($5, category_id),
         is_available = COALESCE($6, is_available),
         is_featured = COALESCE($7, is_featured),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $8 AND is_deleted = FALSE
       RETURNING *`,
      [
        name === undefined ? null : name.trim(),
        description === undefined ? null : description,
        price === undefined ? null : Number(price),
        image_url === undefined ? null : image_url,
        category_id === undefined ? null : Number(category_id),
        is_available === undefined ? null : is_available,
        is_featured === undefined ? null : is_featured,
        id
      ]
    );

    res.json({
      message: "Product updated successfully!",
      product: result.rows[0]
    });
  } catch (error) {
    console.error("Update product error:", error.message);

    res.status(500).json({
      message: "Server error while updating product."
    });
  }
};

// ADMIN: DELETE PRODUCT (SOFT DELETE)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const result = await pool.query(
      `UPDATE products
       SET
         is_deleted = TRUE,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND is_deleted = FALSE
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found or already removed."
      });
    }

    res.json({
      message: "Product removed from the menu successfully!",
      product: result.rows[0]
    });
  } catch (error) {
    console.error("Delete product error:", error.message);

    res.status(500).json({
      message: "Server error while deleting product."
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getAllAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
