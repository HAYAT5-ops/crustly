
const pool = require("../config/db");

// ==========================================
// ADMIN: GET ALL ACTIVE INGREDIENTS
// ==========================================
const getIngredients = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         id,
         name,
         category,
         unit,
         quantity_in_stock,
         minimum_stock,
         cost_per_unit,
         CASE
           WHEN quantity_in_stock <= 0 THEN 'out_of_stock'
           WHEN quantity_in_stock <= minimum_stock THEN 'low_stock'
           ELSE 'in_stock'
         END AS stock_status,
         created_at,
         updated_at
       FROM ingredients
       WHERE is_active = TRUE
       ORDER BY created_at DESC`
    );

    res.status(200).json({
      ingredients: result.rows
    });

  } catch (error) {
    console.error("Get ingredients error:", error.message);

    res.status(500).json({
      message: "Server error while fetching ingredients."
    });
  }
};


// ==========================================
// ADMIN: CREATE OR REACTIVATE INGREDIENT
// ==========================================
const createIngredient = async (req, res) => {
  try {
    const {
      name,
      category = "Other",
      unit,
      quantity_in_stock = 0,
      minimum_stock = 0,
      cost_per_unit = 0
    } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof unit !== "string" ||
      !unit.trim()
    ) {
      return res.status(400).json({
        message: "Ingredient name and unit are required."
      });
    }

    if (
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        message: "Please select a valid ingredient category."
      });
    }

    // Validate numeric fields
    const numbers = [
      quantity_in_stock,
      minimum_stock,
      cost_per_unit
    ];

    if (
      numbers.some(
        (value) =>
          value === null ||
          value === "" ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
      )
    ) {
      return res.status(400).json({
        message: "Stock quantities and cost must be non-negative numbers."
      });
    }

    // Insert new ingredient or reactivate an inactive one
    const result = await pool.query(
      `INSERT INTO ingredients
        (
          name,
          category,
          unit,
          quantity_in_stock,
          minimum_stock,
          cost_per_unit
        )
       VALUES ($1, $2, $3, $4, $5, $6)

       ON CONFLICT (name)
       DO UPDATE SET
         category = EXCLUDED.category,
         unit = EXCLUDED.unit,
         quantity_in_stock = EXCLUDED.quantity_in_stock,
         minimum_stock = EXCLUDED.minimum_stock,
         cost_per_unit = EXCLUDED.cost_per_unit,
         is_active = TRUE,
         updated_at = CURRENT_TIMESTAMP

       WHERE ingredients.is_active = FALSE

       RETURNING *`,
      [
        name.trim(),
        category.trim(),
        unit.trim(),
        Number(quantity_in_stock),
        Number(minimum_stock),
        Number(cost_per_unit)
      ]
    );

    // An active ingredient with this name already exists
    if (result.rows.length === 0) {
      return res.status(409).json({
        message: "An active ingredient with this name already exists."
      });
    }

    res.status(201).json({
      message: "Ingredient created or reactivated successfully!",
      ingredient: result.rows[0]
    });

  } catch (error) {
    console.error("Create ingredient error:", error.message);

    res.status(500).json({
      message: "Server error while creating ingredient."
    });
  }
};


// ==========================================
// ADMIN: UPDATE INGREDIENT
// ==========================================
const updateIngredient = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      category,
      unit,
      quantity_in_stock,
      minimum_stock,
      cost_per_unit
    } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof unit !== "string" ||
      !unit.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        message: "Ingredient name, category, and unit are required."
      });
    }

    // Validate numeric fields
    const numbers = [
      quantity_in_stock,
      minimum_stock,
      cost_per_unit
    ];

    if (
      numbers.some(
        (value) =>
          value === null ||
          value === "" ||
          value === undefined ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
      )
    ) {
      return res.status(400).json({
        message: "Stock quantities and cost must be non-negative numbers."
      });
    }

    // Check whether ingredient exists and is active
    const existingIngredient = await pool.query(
      `SELECT id
       FROM ingredients
       WHERE id = $1
       AND is_active = TRUE`,
      [id]
    );

    if (existingIngredient.rows.length === 0) {
      return res.status(404).json({
        message: "Ingredient not found."
      });
    }

    // Update ingredient
    const result = await pool.query(
      `UPDATE ingredients
       SET
         name = $1,
         category = $2,
         unit = $3,
         quantity_in_stock = $4,
         minimum_stock = $5,
         cost_per_unit = $6,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       AND is_active = TRUE
       RETURNING *`,
      [
        name.trim(),
        category.trim(),
        unit.trim(),
        Number(quantity_in_stock),
        Number(minimum_stock),
        Number(cost_per_unit),
        id
      ]
    );

    res.status(200).json({
      message: "Ingredient updated successfully!",
      ingredient: result.rows[0]
    });

  } catch (error) {
    console.error("Update ingredient error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "An ingredient with this name already exists."
      });
    }

    res.status(500).json({
      message: "Server error while updating ingredient."
    });
  }
};


// ==========================================
// ADMIN: DELETE (DEACTIVATE) INGREDIENT
// ==========================================
const deleteIngredient = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE ingredients
       SET
         is_active = FALSE,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       AND is_active = TRUE
       RETURNING id, name`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Ingredient not found."
      });
    }

    res.status(200).json({
      message: "Ingredient deactivated successfully!",
      ingredient: result.rows[0]
    });

  } catch (error) {
    console.error("Delete ingredient error:", error.message);

    res.status(500).json({
      message: "Server error while deleting ingredient."
    });
  }
};


// ==========================================
// ADMIN: GET INVENTORY SUMMARY
// ==========================================
const getInventorySummary = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*) AS total_ingredients,

         COUNT(*) FILTER (
           WHERE quantity_in_stock > 0
           AND quantity_in_stock <= minimum_stock
         ) AS low_stock_count,

         COUNT(*) FILTER (
           WHERE quantity_in_stock <= 0
         ) AS out_of_stock_count,

         COALESCE(
           SUM(quantity_in_stock * cost_per_unit),
           0
         ) AS total_inventory_value

       FROM ingredients
       WHERE is_active = TRUE`
    );

    res.status(200).json({
      summary: result.rows[0]
    });

  } catch (error) {
    console.error("Get inventory summary error:", error.message);

    res.status(500).json({
      message: "Server error while fetching inventory summary."
    });
  }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
  getIngredients,
  createIngredient,
  updateIngredient,
  deleteIngredient,
  getInventorySummary
};
