import React, { useState } from 'react';
import './App.css';
import { FileUploader } from './components/FileUploader';
import { Dashboard } from './components/Dashboard';
import { DataTable } from './components/DataTable';
import { Charts } from './components/Charts';
import { Comparison } from './components/Comparison';
import { InactiveDepartments } from './components/InactiveDepartments';
import { SalesRepPerformance } from './components/SalesRepPerformance';
import { ProductTrends } from './components/ProductTrends';
import { FranceMap } from './components/FranceMap';
import { AdvancedFilters } from './components/AdvancedFilters';
import { FileUpload, SalesData } from './types';
import { BarChart3, Table, TrendingUp, Home, AlertTriangle, Download, Users, Map, Filter, Target } from 'lucide-react';

function App() {
  const [uploadedFiles, setUploadedFiles] = useState<FileUpload[]>([]);
  const [activeView, setActiveView] = useState<'dashboard' | 'table' | 'charts' | 'comparison' | 'inactive' | 'performance' | 'trends' | 'map' | 'filters'>('dashboard');

  const allData: SalesData[] = uploadedFiles.flatMap(file => file.data);

  const handleAdvancedExport = () => {
    if (allData.length > 0) {
      alert('Export avancé sera développé ultérieurement pour permettre l\'export des graphiques et comparaisons sélectionnés.');
    } else {
      alert('Aucune donnée à exporter. Veuillez d\'abord importer des fichiers.');
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>📊 Analyseur de Ventes</h1>
          <p>Importez, analysez et comparez vos données de ventes</p>
        </div>
      </header>

      <main className="app-main">
        {uploadedFiles.length === 0 ? (
          <div className="welcome-screen">
            <FileUploader
              onFilesLoaded={setUploadedFiles}
              uploadedFiles={uploadedFiles}
            />
          </div>
        ) : (
          <>
            <nav className="nav-bar">
              <div className="nav-tabs">
                <button
                  className={activeView === 'dashboard' ? 'active' : ''}
                  onClick={() => setActiveView('dashboard')}
                >
                  <Home size={18} />
                  Tableau de Bord
                </button>
                <button
                  className={activeView === 'table' ? 'active' : ''}
                  onClick={() => setActiveView('table')}
                >
                  <Table size={18} />
                  Données
                </button>
                <button
                  className={activeView === 'charts' ? 'active' : ''}
                  onClick={() => setActiveView('charts')}
                >
                  <BarChart3 size={18} />
                  Graphiques
                </button>
                <button
                  className={activeView === 'performance' ? 'active' : ''}
                  onClick={() => setActiveView('performance')}
                >
                  <Users size={18} />
                  Commerciaux
                </button>
                <button
                  className={activeView === 'trends' ? 'active' : ''}
                  onClick={() => setActiveView('trends')}
                >
                  <Target size={18} />
                  Tendances
                </button>
                <button
                  className={activeView === 'map' ? 'active' : ''}
                  onClick={() => setActiveView('map')}
                >
                  <Map size={18} />
                  Carte
                </button>
                <button
                  className={activeView === 'comparison' ? 'active' : ''}
                  onClick={() => setActiveView('comparison')}
                >
                  <TrendingUp size={18} />
                  Comparaison
                </button>
                <button
                  className={activeView === 'filters' ? 'active' : ''}
                  onClick={() => setActiveView('filters')}
                >
                  <Filter size={18} />
                  Filtres
                </button>
                <button
                  className={activeView === 'inactive' ? 'active' : ''}
                  onClick={() => setActiveView('inactive')}
                >
                  <AlertTriangle size={18} />
                  Territoires
                </button>
              </div>

              <div className="nav-actions">
                <button onClick={handleAdvancedExport} className="export-btn primary">
                  <Download size={18} />
                  Export Avancé
                </button>
              </div>
            </nav>

            <div className="content-area">
              {activeView === 'dashboard' && <Dashboard data={allData} />}
              {activeView === 'table' && <DataTable data={allData} title="Toutes les Données" />}
              {activeView === 'charts' && <Charts data={allData} />}
              {activeView === 'performance' && <SalesRepPerformance data={allData} />}
              {activeView === 'trends' && <ProductTrends data={allData} />}
              {activeView === 'map' && <FranceMap data={allData} />}
              {activeView === 'comparison' && <Comparison data={allData} uploadedFiles={uploadedFiles} />}
              {activeView === 'filters' && <AdvancedFilters data={allData} />}
              {activeView === 'inactive' && <InactiveDepartments data={allData} />}
            </div>

            <div className="file-manager">
              <FileUploader
                onFilesLoaded={setUploadedFiles}
                uploadedFiles={uploadedFiles}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
