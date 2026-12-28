const Inventory = require('../models/inventoryModel');
const { httpError, toHttpException } = require('../utils/http');
const { isValidObjectId, pick } = require('../utils/validation');

const INVENTORY_FIELDS = [
  'name',
  'sku',
  'quantity',
  'minQuantity',
  'maxQuantity',
  'unit',
  'category',
  'price',
  'supplier',
  'status',
];

class EstoqueController {
  async getAll(query) {
    try {
      const { category, lowStock } = query || {};
      const filter = {};
      if (category) filter.category = category;
      const inventories = await Inventory.find(filter).sort({ name: 1 });
      if (lowStock === 'true') {
        return inventories.filter((item) => item.quantity <= item.minQuantity);
      }
      return inventories;
    } catch (error) {
      throw toHttpException(error, 'Erro ao listar itens');
    }
  }

  async getById(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const item = await Inventory.findById(id);
      if (!item) throw httpError(404, 'Item não encontrado');
      return item;
    } catch (error) {
      throw toHttpException(error, 'Erro ao buscar item');
    }
  }

  async create(body) {
    try {
      const item = new Inventory(pick(body, INVENTORY_FIELDS));
      return await item.save();
    } catch (error) {
      throw toHttpException(error, 'Erro ao criar item');
    }
  }

  async update(id, body) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const item = await Inventory.findByIdAndUpdate(id, pick(body, INVENTORY_FIELDS), {
        new: true,
        runValidators: true,
      });
      if (!item) throw httpError(404, 'Item não encontrado');
      return item;
    } catch (error) {
      throw toHttpException(error, 'Erro ao atualizar item');
    }
  }

  async remove(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const item = await Inventory.findByIdAndDelete(id);
      if (!item) throw httpError(404, 'Item não encontrado');
      return { message: 'Item removido com sucesso' };
    } catch (error) {
      throw toHttpException(error, 'Erro ao remover item');
    }
  }

  async updateStock(id, body) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const { quantity } = body || {};
      if (quantity === undefined) throw httpError(400, 'Quantidade é obrigatória');
      const numericQuantity = Number(quantity);
      if (Number.isNaN(numericQuantity) || numericQuantity < 0) {
        throw httpError(400, 'Quantidade deve ser um número maior ou igual a zero');
      }
      const item = await Inventory.findById(id);
      if (!item) throw httpError(404, 'Item não encontrado');
      item.quantity = numericQuantity;
      item.lastStockUpdate = new Date();
      return await item.save();
    } catch (error) {
      throw toHttpException(error, 'Erro ao atualizar estoque');
    }
  }
}

module.exports = EstoqueController;
