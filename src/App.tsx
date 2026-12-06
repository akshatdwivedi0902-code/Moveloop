import { useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ReservationModal } from './components/ReservationModal';
import { MoveLoopProvider } from './context/MoveLoopContext';
import { AboutPage } from './pages/AboutPage';
import { FounderDashboardPage } from './pages/FounderDashboardPage';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { OrdersPage } from './pages/OrdersPage';
import { RoomBundlesPage } from './pages/RoomBundlesPage';
import { SellItemPage } from './pages/SellItemPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { NavPage, Product, ProductCategory, RoomBundle } from './types/moveloop';

function MoveLoopShell() {
  const [currentPage, setCurrentPage] = useState<NavPage>('home');
  const [marketplaceSearch, setMarketplaceSearch] = useState('');
  const [marketplaceCategory, setMarketplaceCategory] = useState<ProductCategory | 'All'>('All');

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [reservationTarget, setReservationTarget] = useState<
    | { type: 'product'; product: Product }
    | { type: 'bundle'; bundle: RoomBundle }
    | null
  >(null);

  const handleSearchToMarketplace = (query: string, category: ProductCategory | 'All' = 'All') => {
    setMarketplaceSearch(query);
    setMarketplaceCategory(category);
    setCurrentPage('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: NavPage) => {
    if (page === 'marketplace') {
      setMarketplaceSearch('');
      setMarketplaceCategory('All');
    }
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F1] text-[#122620]">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentPage === 'home' ? (
          <HomePage
            onNavigate={handleNavigate}
            onSearchToMarketplace={handleSearchToMarketplace}
            onReserveBundle={(bundle) => setReservationTarget({ type: 'bundle', bundle })}
          />
        ) : null}

        {currentPage === 'marketplace' ? (
          <MarketplacePage
            key={`${marketplaceSearch}::${marketplaceCategory}`}
            initialSearch={marketplaceSearch}
            initialCategory={marketplaceCategory}
            onViewProduct={(product) => setDetailProduct(product)}
            onReserveProduct={(product) => setReservationTarget({ type: 'product', product })}
          />
        ) : null}

        {currentPage === 'bundles' ? (
          <RoomBundlesPage
            onReserveBundle={(bundle) => setReservationTarget({ type: 'bundle', bundle })}
          />
        ) : null}

        {currentPage === 'sell' ? <SellItemPage onNavigate={handleNavigate} /> : null}

        {currentPage === 'orders' ? <OrdersPage onNavigate={handleNavigate} /> : null}

        {currentPage === 'profile' ? <StudentProfilePage onNavigate={handleNavigate} /> : null}

        {currentPage === 'dashboard' ? <FounderDashboardPage /> : null}

        {currentPage === 'about' ? <AboutPage onNavigate={handleNavigate} /> : null}
      </main>

      <Footer onNavigate={handleNavigate} />

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onReserve={(product) => setReservationTarget({ type: 'product', product })}
      />

      {reservationTarget ? (
        <ReservationModal
          key={
            reservationTarget.type === 'product'
              ? `prod-${reservationTarget.product.id}`
              : `bnd-${reservationTarget.bundle.id}`
          }
          target={reservationTarget}
          onClose={() => setReservationTarget(null)}
          onNavigate={handleNavigate}
        />
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <MoveLoopProvider>
      <MoveLoopShell />
    </MoveLoopProvider>
  );
}
