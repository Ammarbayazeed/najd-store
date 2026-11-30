import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowLeft, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { getFullImageUrl } from '../services/api';

export const CartPage: React.FC = () => {
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container-custom py-24 text-center">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#F0EBE7] flex items-center justify-center text-4xl">
          🏺
        </div>
        <h1 className="font-arabic-heading text-2xl font-bold text-[#8A5D3C] mb-2">
          سلة المشتريات فارغة
        </h1>
        <p className="text-sm text-[#786558] mb-6">
          لم تقم بإضافة أي من عطور نجد الفاخرة إلى سلتك حتى الآن.
        </p>
        <Link to="/products" className="btn-primary inline-flex">
          <ShoppingBag size={18} />
          <span>تصفح تشكيلة العطور الآن</span>
        </Link>
      </div>
    );
  }

  const subTotal = getTotalPrice();

  return (
    <div className="container-custom py-10 flex flex-col gap-8">
      <div className="border-b border-[#D6C6BA] pb-4 flex items-center justify-between">
        <div>
          <h1 className="font-arabic-heading text-3xl font-bold text-[#8A5D3C]">
            سلة المشتريات
          </h1>
          <p className="text-xs sm:text-sm text-[#786558]">
            لديك ({items.length}) منتجات مختارة في سلتك
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:text-red-700 bg-transparent border-0 cursor-pointer font-bold"
        >
          تفريغ السلة بالكامل
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* قائمة المنتجات في السلة */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {items.map(({ product, quantity }) => {
            const mainImg = product.images?.find((i) => i.isMain)?.imageUrl || product.images?.[0]?.imageUrl;
            const available = product.inventory?.currentQty ?? 99;

            return (
              <div
                key={product.id}
                className="card-najd p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F0EBE7] border border-[#D6C6BA] flex-shrink-0">
                    {mainImg ? (
                      <img
                        src={getFullImageUrl(mainImg)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🏺</div>
                    )}
                  </div>
                  <div>
                    <Link
                      to={`/products/${product.id}`}
                      className="font-bold text-base text-[#3D2E24] hover:text-[#8A5D3C] text-decoration-none block"
                    >
                      {product.name}
                    </Link>
                    <span className="text-xs text-[#956C4E] block mt-0.5">
                      {product.category?.name}
                    </span>
                    <span className="text-sm font-extrabold text-[#8A5D3C] block mt-1">
                      {Number(product.price).toLocaleString('ar-SA')} ر.س
                    </span>
                  </div>
                </div>

                {/* التحكم بالكمية والإجمالي */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-[#D6C6BA]/50">
                  <div className="flex items-center border border-[#D6C6BA] rounded-lg bg-white">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center font-bold text-base text-[#8A5D3C] hover:bg-[#F0EBE7] border-0 bg-transparent cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-[#3D2E24]">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, Math.min(available, quantity + 1))}
                      className="w-8 h-8 flex items-center justify-center font-bold text-base text-[#8A5D3C] hover:bg-[#F0EBE7] border-0 bg-transparent cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-extrabold text-base text-[#3D2E24] min-w-[80px] text-left">
                    {(product.price * quantity).toLocaleString('ar-SA')} ر.س
                  </span>

                  <button
                    onClick={() => removeItem(product.id)}
                    className="text-[#786558] hover:text-red-600 p-1.5 rounded-lg border-0 bg-transparent cursor-pointer transition-colors"
                    title="حذف المنتج"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ملخص الطلب */}
        <div className="card-najd p-6 flex flex-col gap-5 sticky top-24">
          <h2 className="font-arabic-heading text-xl font-bold text-[#8A5D3C] border-b border-[#D6C6BA] pb-3">
            ملخص الطلب
          </h2>

          <div className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between text-[#786558]">
              <span>مجموع قيمة المنتجات:</span>
              <span className="font-bold text-[#3D2E24]">{subTotal.toLocaleString('ar-SA')} ر.س</span>
            </div>

            <div className="flex justify-between text-[#786558]">
              <span>رسوم التوصيل:</span>
              <span className="font-bold text-[#1E7E34]">يُنسق مع الإدارة</span>
            </div>

            <div className="border-t border-[#D6C6BA] pt-3 flex justify-between items-baseline text-base font-extrabold text-[#8A5D3C]">
              <span>الإجمالي النهائي:</span>
              <span className="text-2xl">{subTotal.toLocaleString('ar-SA')} ر.س</span>
            </div>
          </div>

          <div className="p-3 bg-[#F0EBE7] rounded-xl text-xs text-[#786558] flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#8A5D3C] flex-shrink-0" />
            <span>الدفع بالتحويل البنكي الخارجي مع إرفاق السند في الخطوة التالية.</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="btn-primary w-full py-3.5 text-base"
          >
            <span>متابعة إتمام الطلب</span>
            <ArrowLeft size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
