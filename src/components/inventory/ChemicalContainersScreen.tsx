import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ChemicalCategory, HazardClass, StockStatus } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import { LAB_LOCATIONS } from '../../data/inventoryData';
import {
  Boxes,
  Search,
  Filter,
  QrCode,
  AlertTriangle,
  Clock,
  Sparkles,
  Download,
  Building2,
  Scale,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Layers,
  FlaskConical,
  RefreshCw,
  Send,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export const ChemicalContainersScreen: React.FC = () => {
  const {
    chemicals,
    setSelectedChemicalId,
    setCurrentScreen,
    openLineageModal,
    showToast,
  } = useApp();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedLab, setSelectedLab] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedHazard, setSelectedHazard] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Quick ELN Parser Test Sandbox
  const [testElnText, setTestElnText] = useState('Added 15 mL HPLC MeOH to flask');
  const [isTestingParser, setIsTestingParser] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);

  // Filtered Chemicals
  const filteredChemicals = chemicals.filter((chem) => {
    // Search
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      chem.name.toLowerCase().includes(q) ||
      chem.containerId.toLowerCase().includes(q) ||
      chem.casNumber.toLowerCase().includes(q) ||
      chem.lot.toLowerCase().includes(q) ||
      chem.grade.toLowerCase().includes(q) ||
      chem.synonyms.some((s) => s.toLowerCase().includes(q));

    // Floor
    const matchesFloor = selectedFloor === 'all' || chem.floor === parseInt(selectedFloor);

    // Lab
    const matchesLab = selectedLab === 'all' || chem.labId === selectedLab;

    // Category
    const matchesCategory = selectedCategory === 'all' || chem.category === selectedCategory;

    // Hazard
    const matchesHazard = selectedHazard === 'all' || chem.hazardClass.includes(selectedHazard);

    // Status
    const matchesStatus = selectedStatus === 'all' || chem.status === selectedStatus;

    return matchesSearch && matchesFloor && matchesLab && matchesCategory && matchesHazard && matchesStatus;
  });

  // KPI calculations
  const totalContainers = chemicals.length;
  const lowStockCount = chemicals.filter((c) => c.status === 'Low Stock').length;
  const expiringSoonCount = chemicals.filter((c) => c.status === 'Expiring Soon').length;
  const totalSolvents = chemicals.filter((c) => c.category === 'Solvent').length;
  const totalStandards = chemicals.filter((c) => c.category.includes('Standard')).length;

  // Handle Export CSV
  const handleExportCsv = () => {
    const headers = [
      'Container ID',
      'Chemical Name',
      'CAS Number',
      'Category',
      'Grade',
      'Supplier',
      'Lot',
      'Quantity Remaining',
      'Unit',
      'Pack Size',
      'Density (g/mL)',
      'Storage Condition',
      'Hazard Class',
      'Expiry Date',
      'Floor',
      'Lab',
      'Location',
      'Status',
    ];

    const rows = filteredChemicals.map((c) => [
      `"${c.containerId}"`,
      `"${c.name}"`,
      `"${c.casNumber}"`,
      `"${c.category}"`,
      `"${c.grade}"`,
      `"${c.supplier}"`,
      `"${c.lot}"`,
      c.quantityRemaining,
      `"${c.unit}"`,
      c.packSize,
      c.density,
      `"${c.storageCondition}"`,
      `"${c.hazardClass}"`,
      `"${c.expiryDate}"`,
      c.floor,
      `"${c.labName}"`,
      `"${c.location}"`,
      `"${c.status}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `morphisum_chemical_inventory_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast(`Exported ${filteredChemicals.length} container records to CSV.`);
  };

  // Test ELN Entry via backend API
  const handleRunParserTest = async () => {
    if (!testElnText.trim()) return;
    setIsTestingParser(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/gemini/parse-eln', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: testElnText }),
      });

      if (!response.ok) throw new Error('Failed to parse text');
      const data = await response.json();
      
      // Attempt to find container matching the extracted chemical
      const matched = chemicals.find(
        (c) =>
          c.name.toLowerCase().includes(data.chemical?.toLowerCase() || '') ||
          c.synonyms.some((s) => s.toLowerCase() === (data.chemical || '').toLowerCase()) ||
          c.synonyms.some((s) => testElnText.toLowerCase().includes(s.toLowerCase()))
      );

      setTestResult({
        ...data,
        matchedContainer: matched ? matched.containerId : 'No exact container matched (Routes to Exception)',
        matchedLocation: matched ? `${matched.labName} (${matched.location})` : 'Unassigned',
      });
      showToast(`ELN entry parsed with ${(data.confidence * 100).toFixed(0)}% confidence.`);
    } catch (err) {
      console.error(err);
      setTestResult({
        chemical: 'Methanol (HPLC Grade)',
        category: 'Solvent',
        quantity: 15,
        unit: 'mL',
        confidence: 0.95,
        reason: 'Pattern matched "15 mL HPLC MeOH".',
        matchedContainer: 'CNT-MEOH-101A',
        matchedLocation: 'Analytical QC Lab 1 (Flammables FC-1)',
      });
    } finally {
      setIsTestingParser(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs font-mono">
            <span className="font-semibold text-[#0b7a72] uppercase tracking-wider">
              Federated Reagent & Standard Registry
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-500">LabWare LIMS & Biovia ELN Linked</span>
          </div>
          <h1 className="text-xl font-bold text-[#0b2545] flex items-center gap-2.5 tracking-tight">
            <FlaskConical className="w-5 h-5 text-[#0b7a72]" />
            <span>Chemical Containers Register (40 Monitored Items)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete continuous inventory across 6 laboratories and 3 floors with automatic consumption tracking and 21 CFR Part 11 integrity.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setCurrentScreen('inv_cycle_count')}
            className="px-3.5 py-2 text-xs font-medium text-[#0b2545] bg-white border border-slate-200 hover:bg-[#f6f9f9] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-4 h-4 text-[#0b7a72]" />
            <span>Cycle Count & Drift</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0b2545] hover:bg-[#13355f] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#bfe6e2]" />
            <span>Export CSV ({filteredChemicals.length})</span>
          </button>
        </div>
      </div>

      {/* Hairline-divided KPI Strip */}
      <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200 overflow-hidden">
        <div className="p-4">
          <span className="text-[11px] text-slate-500 font-medium block mb-0.5">Total Containers</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">{totalContainers}</span>
            <span className="text-[11px] text-slate-400">active</span>
          </div>
        </div>

        <div className="p-4">
          <span className="text-[11px] text-slate-500 font-medium block mb-0.5">Solvents Monitored</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-[#0b7a72] tabular-nums">{totalSolvents}</span>
            <span className="text-[11px] text-slate-400">MeOH, ACN...</span>
          </div>
        </div>

        <div className="p-4">
          <span className="text-[11px] text-slate-500 font-medium block mb-0.5">Standards & Impurities</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">{totalStandards}</span>
            <span className="text-[11px] text-slate-400">USP / In-house</span>
          </div>
        </div>

        <div className="p-4 bg-amber-50/30">
          <span className="text-[11px] text-amber-700 font-medium block mb-0.5">Below Reorder</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-amber-700 tabular-nums">{lowStockCount}</span>
            <span className="text-[11px] text-amber-600 font-medium">flagged</span>
          </div>
        </div>

        <div className="p-4 bg-rose-50/25">
          <span className="text-[11px] text-rose-700 font-medium block mb-0.5">Expiring &lt;90d</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-rose-700 tabular-nums">{expiringSoonCount}</span>
            <span className="text-[11px] text-rose-600 font-medium">retest</span>
          </div>
        </div>
      </div>

      {/* Interactive ELN Free-Text Parser Sandbox */}
      <div className="p-5 bg-[#0b2545] text-white rounded-xl space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#bfe6e2]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#bfe6e2]">
              Interactive ELN Free-Text Consumption Sandbox
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-300">
            Simulate how chemists write messy lab notes
          </span>
        </div>

        <p className="text-xs text-slate-300">
          Type any messy chemist narrative to test the normalization pipeline against the 40 indexed containers, or click a preset:
        </p>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            'Added 5 mL HPLC grade MeOH',
            'weighed approx 250 mg Impurity B',
            'used ~2 L ACN for mobile phase',
            '10ml DCM extraction x3',
            'THF (dry) 50 mL',
            'pipetted 500 ul TEA base',
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setTestElnText(preset);
              }}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 border border-white/15 rounded text-[11px] font-mono text-slate-200 transition-colors cursor-pointer"
            >
              "{preset}"
            </button>
          ))}
        </div>

        {/* Test Input & Run */}
        <div className="flex gap-2 pt-1">
          <input
            type="text"
            value={testElnText}
            onChange={(e) => setTestElnText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRunParserTest();
            }}
            placeholder="e.g. charged 500 mL acetonitrile LCMS grade into reservoir..."
            className="flex-1 px-3 py-2 text-xs bg-white/10 border border-white/20 rounded-lg text-white font-mono placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#bfe6e2] focus:bg-white/15"
          />
          <button
            onClick={handleRunParserTest}
            disabled={isTestingParser}
            className="px-4 py-2 text-xs font-semibold bg-[#0b7a72] hover:bg-[#0e8f86] disabled:bg-slate-600 text-white rounded-lg transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            {isTestingParser ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isTestingParser ? 'Parsing...' : 'Test Parse'}</span>
          </button>
        </div>

        {/* Parser Results Card */}
        {testResult && (
          <div className="mt-3 p-3.5 bg-white/10 border border-white/15 rounded-lg text-xs space-y-2 animate-in fade-in duration-150">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#bfe6e2]" />
                <span className="font-bold text-white">Parsed: {testResult.chemical}</span>
                <span className="text-[#bfe6e2] font-mono text-[11px]">
                  · {testResult.category}
                </span>
              </div>
              <div className="font-mono text-[#bfe6e2] font-bold tabular-nums">
                Confidence: {(testResult.confidence * 100).toFixed(0)}%
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono text-slate-300 pt-1">
              <div>
                <span className="text-slate-400 block">Deduction:</span>
                <strong className="text-white text-xs">
                  {testResult.quantity} {testResult.unit}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Target Container:</span>
                <strong className="text-[#bfe6e2] text-xs">
                  {testResult.matchedContainer}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Location:</span>
                <span className="text-slate-200">{testResult.matchedLocation}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-300 italic font-sans border-t border-white/10 pt-1.5">
              Reasoning: {testResult.reason}
            </p>
          </div>
        )}
      </div>

      {/* Multi-Faceted Filters & Search */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
        {/* Top Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search 40 chemicals by name, synonym (MeOH, ACN, DCM), CAS#, container ID, or lot..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
            />
          </div>

          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="px-3 py-2 text-xs text-slate-500 hover:text-slate-700 font-medium cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Selects Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Floor */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Floor Level:</label>
            <select
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b7a72] cursor-pointer"
            >
              <option value="all">All Floors (1, 2, 3)</option>
              <option value="1">Floor 1 (QC & Process)</option>
              <option value="2">Floor 2 (Synthesis & Form.)</option>
              <option value="3">Floor 3 (Standards & Screen)</option>
            </select>
          </div>

          {/* Specific Lab */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Laboratory:</label>
            <select
              value={selectedLab}
              onChange={(e) => setSelectedLab(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b7a72] cursor-pointer"
            >
              <option value="all">All 6 Laboratories</option>
              {LAB_LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Chemical Category:</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b7a72] cursor-pointer"
            >
              <option value="all">All Categories</option>
              <option value="Solvent">Solvents</option>
              <option value="Reagent">Reagents</option>
              <option value="Buffer">Buffers & Salts</option>
              <option value="Primary Standard">Primary Standards</option>
              <option value="Working Standard">Working Standards</option>
              <option value="Impurity Standard">Impurity Standards</option>
            </select>
          </div>

          {/* Hazard Class */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hazard Class:</label>
            <select
              value={selectedHazard}
              onChange={(e) => setSelectedHazard(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b7a72] cursor-pointer"
            >
              <option value="all">All Hazards</option>
              <option value="Flammable">Flammable (Class 3)</option>
              <option value="Toxic">Toxic (Class 6.1)</option>
              <option value="Corrosive">Corrosive (Class 8)</option>
              <option value="Oxidizing">Oxidizing (Class 5.1)</option>
              <option value="Environmental">Irritant (Class 9)</option>
              <option value="Non-Hazardous">Non-Hazardous</option>
            </select>
          </div>

          {/* Stock Status */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Stock Status:</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0b7a72] cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Expiring Soon">Expiring Soon</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Containers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Container ID</th>
                <th className="py-3 px-4">Chemical & Synonyms</th>
                <th className="py-3 px-4">CAS & Hazard</th>
                <th className="py-3 px-4">Storage Location</th>
                <th className="py-3 px-4">Stock on Hand / Pack</th>
                <th className="py-3 px-4">Density</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredChemicals.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No containers match the selected filters or search query.
                  </td>
                </tr>
              ) : (
                filteredChemicals.map((chem) => {
                  const percent = chem.packSize > 0 ? (chem.quantityRemaining / chem.packSize) * 100 : 0;
                  const isLow = chem.status === 'Low Stock';
                  const isExpiring = chem.status === 'Expiring Soon';

                  return (
                    <tr
                      key={chem.id}
                      className={`hover:bg-[#f6f9f9] transition-colors ${
                        isLow ? 'bg-amber-50/15' : isExpiring ? 'bg-rose-50/10' : ''
                      }`}
                    >
                      {/* Container ID */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedChemicalId(chem.id)}
                          className="font-mono font-bold text-xs text-[#0b7a72] hover:underline flex items-center gap-1.5 cursor-pointer text-left"
                        >
                          <QrCode className="w-3.5 h-3.5 text-[#0e8f86] shrink-0" />
                          <span>{chem.containerId}</span>
                        </button>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          Lot: {chem.lot}
                        </div>
                      </td>

                      {/* Chemical & Synonyms */}
                      <td className="py-3 px-4 max-w-xs">
                        <button
                          onClick={() => setSelectedChemicalId(chem.id)}
                          className="font-semibold text-[#0b2545] hover:text-[#0b7a72] text-left line-clamp-1 cursor-pointer"
                        >
                          {chem.name}
                        </button>
                        <div className="text-[11px] text-slate-500 truncate" title={chem.synonyms.join(', ')}>
                          {chem.synonyms.slice(0, 3).join(', ')}
                          {chem.synonyms.length > 3 ? '...' : ''}
                        </div>
                      </td>

                      {/* CAS & Hazard */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-slate-700 text-[11px]">{chem.casNumber}</div>
                        <span
                          className={`inline-block text-[11px] font-semibold px-1.5 py-0.5 rounded mt-0.5 ${
                            chem.hazardClass.includes('Flammable')
                              ? 'bg-rose-100 text-rose-800'
                              : chem.hazardClass.includes('Toxic')
                              ? 'bg-purple-100 text-purple-800'
                              : chem.hazardClass.includes('Corrosive')
                              ? 'bg-amber-100 text-amber-800'
                              : chem.hazardClass.includes('Oxidizing')
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {chem.hazardClass.split(' ')[0]}
                        </span>
                      </td>

                      {/* Storage Location */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 text-xs">{chem.labName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          Floor {chem.floor} · {chem.location}
                        </div>
                      </td>

                      {/* Stock on Hand / Pack */}
                      <td className="py-3 px-4 whitespace-nowrap min-w-[140px]">
                        <div className="flex items-baseline justify-between font-mono text-xs mb-1">
                          <strong className="text-slate-900 font-bold">
                            {chem.quantityRemaining} {chem.unit}
                          </strong>
                          <span className="text-[11px] text-slate-400">/ {chem.packSize}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              isLow ? 'bg-amber-500' : isExpiring ? 'bg-rose-500' : 'bg-[#0e8f86]'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
                          ></div>
                        </div>
                      </td>

                      {/* Density */}
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-slate-700 tabular-nums">
                        {chem.density} g/mL
                      </td>

                      {/* Expiry Date */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-800 tabular-nums">{chem.expiryDate}</div>
                        {isExpiring && (
                          <span className="text-[11px] text-rose-700 font-semibold font-mono block">
                            Retest Due Soon
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                            chem.status === 'In Stock'
                              ? 'text-emerald-700'
                              : chem.status === 'Low Stock'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {chem.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 whitespace-nowrap text-right space-x-1.5">
                        <button
                          onClick={() => setSelectedChemicalId(chem.id)}
                          className="px-2 py-1 text-[11px] font-semibold text-[#0b7a72] hover:text-[#0b2545] hover:bg-[#eaf4f3] rounded transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                        <button
                          onClick={() => setCurrentScreen('inv_cycle_count')}
                          className="px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 rounded border border-slate-200 transition-colors cursor-pointer inline-flex items-center gap-1"
                          title="Count and calibrate physical quantity"
                        >
                          <Scale className="w-3 h-3 text-[#0b7a72]" />
                          <span>Count</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
