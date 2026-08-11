"use client";

import React, { useState } from "react";
import { logBodyweight, deleteBodyweight } from "@/actions/bodyweight.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { NavIcon } from "@/components/ui/NavIcon";
import styles from "./bodyweight.module.css";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

type BodyweightRecord = {
  id: string;
  weightKg: number;
  date: Date;
  notes: string | null;
};

interface BodyweightTrackerProps {
  initialRecords: BodyweightRecord[];
  weightUnit: string;
}

export function BodyweightTracker({ initialRecords, weightUnit }: BodyweightTrackerProps) {
  const [records, setRecords] = useState<BodyweightRecord[]>(initialRecords);
  const [weight, setWeight] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayMultiplier = weightUnit === "lbs" ? 2.20462 : 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    
    setIsSubmitting(true);
    
    // Convert to kg for storage if user is using lbs
    const weightVal = parseFloat(weight);
    const weightInKg = weightUnit === "lbs" ? weightVal / 2.20462 : weightVal;
    
    const res = await logBodyweight(date, weightInKg, notes);
    
    if (res.success) {
      // Optimistic update
      const newRecord = {
        id: "temp-" + Date.now(),
        weightKg: weightInKg,
        date: new Date(date),
        notes: notes || null
      };
      
      const updated = [...records.filter(r => new Date(r.date).toISOString().split('T')[0] !== date), newRecord];
      updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecords(updated);
      
      setWeight("");
      setNotes("");
    } else {
      alert("Failed to log bodyweight: " + res.error);
    }
    
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    
    const res = await deleteBodyweight(id);
    if (res.success) {
      setRecords(records.filter(r => r.id !== id));
    } else {
      alert("Failed to delete record: " + res.error);
    }
  };

  const chartData = [...records].reverse().map(r => ({
    date: new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    weight: parseFloat((r.weightKg * displayMultiplier).toFixed(1))
  }));

  return (
    <div className={styles.container}>
      <Card padding="md">
        <div className={styles.header}>
          <h2 className={styles.title}>Log Bodyweight</h2>
        </div>
        <form onSubmit={handleSubmit} className={styles.logForm}>
          <div className={styles.inputRow}>
            <div className={styles.inputGroup} style={{ flex: 1 }}>
              <label className={styles.label}>Weight ({weightUnit})</label>
              <Input 
                type="number" 
                step="0.1"
                min="0"
                value={weight} 
                onChange={(e) => setWeight(e.target.value)}
                required
                placeholder="e.g. 75.5"
              />
            </div>
            <div className={styles.inputGroup} style={{ flex: 1 }}>
              <label className={styles.label}>Date</label>
              <Input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Notes (Optional)</label>
            <Input 
              type="text" 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Fasting, post-workout, etc."
            />
          </div>
          <Button type="submit" disabled={isSubmitting} variant="primary">
            {isSubmitting ? "Saving..." : "Save Record"}
          </Button>
        </form>
      </Card>

      {records.length > 0 && (
        <Card padding="md">
          <div className={styles.header}>
            <h2 className={styles.title}>Progress</h2>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={12} tickMargin={10} />
                <YAxis domain={['auto', 'auto']} stroke="var(--color-text-muted)" fontSize={12} width={40} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--color-accent-primary)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="var(--color-accent-primary)" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: 'var(--color-accent-primary)' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card padding="md">
        <div className={styles.header}>
          <h2 className={styles.title}>History</h2>
        </div>
        {records.length === 0 ? (
          <p style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-sm)" }}>No records found.</p>
        ) : (
          <div className={styles.historyList}>
            {records.map(record => {
              const displayWeight = (record.weightKg * displayMultiplier).toFixed(1);
              return (
                <div key={record.id} className={styles.historyItem}>
                  <div className={styles.historyDetails}>
                    <span className={styles.historyDate}>
                      {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className={styles.historyWeight}>
                      {displayWeight} {weightUnit}
                    </span>
                    {record.notes && (
                      <span className={styles.historyNotes}>{record.notes}</span>
                    )}
                  </div>
                  <div className={styles.actions}>
                    <button 
                      onClick={() => handleDelete(record.id)}
                      className={styles.deleteBtn}
                      aria-label="Delete record"
                    >
                      <NavIcon name="trash" size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
