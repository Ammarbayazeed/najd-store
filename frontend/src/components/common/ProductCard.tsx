import React, { useState } from 'react';
import { Product } from '../../types';
import { useCartStore } from '../../store/useCartStore';
import { getFullImageUrl } from '../../services/api';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [selectedQty, setSelectedQty] = useState(1);
  const addItem = useCartStore((state) => state.addItem);

  const mainImage = product.images?.find((img) => img.isMain)?.imageUrl || product.images?.[0]?.imageUrl;
  const currentStock = product.inventory?.currentQty ?? 10;
  const isOutOfStock = currentStock <= 0;
  const isLowStock = currentStock > 0 && currentStock <= 5;

  const handleAddToCart = () => {
    addItem(product, selectedQty);
    setSelectedQty(1);
  };

  return (
    <div className="product-card">
      {/* صورة العطر */}
      <div className="product-img">
        {mainImage ? (
          <img src={getFullImageUrl(mainImage)} alt={product.name} />
        ) : (
          <span>🏺</span>
        )}
      </div>

      {/* تفاصيل العطر والطلب */}
      <div className="product-body">
        <h3 className="product-name">{product.name}</h3>

        <p className="product-desc">
          {product.description || 'عطر شرقي فاخر من دهن العود والأصالة النجدية.'}
        </p>

        <div className="product-price">
          {Number(product.price).toLocaleString('ar-SA')} ريال
        </div>

        {/* شارة حالة المخزون */}
        <div>
          {isOutOfStock ? (
            <span className="stock-badge low">نفد من المخزون</span>
          ) : isLowStock ? (
            <span className="stock-badge low">متبقي {currentStock} فقط!</span>
          ) : (
            <span className="stock-badge ok">متوفر في المخزون</span>
          )}
        </div>

        {/* أدوات اختيار الكمية والإضافة للسلة */}
        <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
          {!isOutOfStock && (
            <div className="qty-controls">
              <button
                className="qty-btn"
                type="button"
                onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span className="qty-display">{selectedQty}</span>
              <button
                className="qty-btn"
                type="button"
                onClick={() => setSelectedQty((q) => Math.min(currentStock, q + 1))}
              >
                +
              </button>
            </div>
          )}

          <button
            className="add-to-cart-btn"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            type="button"
          >
            {isOutOfStock ? 'نفد المخزون' : 'أضف للسلة 🛍️'}
          </button>
        </div>
      </div>
    </div>
  );
};
