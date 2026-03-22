import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchMachines, fetchOperators, fetchLogs, fetchAI } from '../api/api';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [machines, setMachines] = useState([]);
  const [operators, setOperators] = useState([]);
  const [logs, setLogs] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Global filters
  const [filters, setFilters] = useState({
    machineIdleMin: 0,
    operatorIdleMin: 0,
    showUnattended: false,
    showIdle: false,
    showNotEngaged: false,
  });

  // Selected items
  const [selectedMachineId, setSelectedMachineId] = useState(null);
  const [selectedMachineIds, setSelectedMachineIds] = useState([]);
  const [selectedOperatorIds, setSelectedOperatorIds] = useState([]);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [mData, oData, lData, aData] = await Promise.allSettled([
        fetchMachines(),
        fetchOperators(),
        fetchLogs(),
        fetchAI(),
      ]);
      if (mData.status === 'fulfilled') {
        setMachines(Array.isArray(mData.value) ? mData.value : []);
      }
      if (oData.status === 'fulfilled') {
        setOperators(Array.isArray(oData.value) ? oData.value : []);
      }
      if (lData.status === 'fulfilled') {
        setLogs(Array.isArray(lData.value) ? lData.value : []);
      }
      if (aData.status === 'fulfilled') {
        setAiInsights(Array.isArray(aData.value) ? aData.value : []);
      }
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [loadData]);

  // Filtered machines
  const filteredMachines = machines.filter(m => {
    if (filters.machineIdleMin > 0 && (m['Machine Idle TIme'] || 0) < filters.machineIdleMin) return false;
    if (filters.showUnattended && (m['NHs RSSI'] || 0) <= (m['RSSI Limit'] || 5)) return false;
    if (filters.showIdle && m['Status'] !== 'Idle') return false;
    return true;
  });

  // Filtered operators
  const filteredOperators = operators.filter(o => {
    if (filters.operatorIdleMin > 0 && (o['Total Idle Time'] || 0) < filters.operatorIdleMin) return false;
    if (filters.showNotEngaged) {
      const engaged = machines.some(m => {
        const ops = (m['Accessed By operators'] || '').split(',').map(x => x.trim());
        return ops.includes(o['Operator ID']);
      });
      if (engaged) return false;
    }
    return true;
  });

  // Priority score calculation
  const getPriorityScore = (machine) => {
    const criticality = ((machine['Critic Level'] || 1) / 5) * 40;
    const idleScore = Math.min((machine['Machine Idle TIme'] || 0) / 30, 1) * 30;
    const unattended = (machine['NHs RSSI'] || 0) > (machine['RSSI Limit'] || 5) ? 30 : 0;
    return Math.round(criticality + idleScore + unattended);
  };

  return (
    <DataContext.Provider value={{
      machines,
      operators,
      logs,
      aiInsights,
      loading,
      error,
      lastUpdated,
      filters,
      setFilters,
      filteredMachines,
      filteredOperators,
      selectedMachineId,
      setSelectedMachineId,
      selectedMachineIds,
      setSelectedMachineIds,
      selectedOperatorIds,
      setSelectedOperatorIds,
      getPriorityScore,
      refresh: loadData,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
