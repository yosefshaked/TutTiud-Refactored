import React, { useState, useMemo, useRef } from 'react';
import { ChevronDown, Search, RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/utils.js';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import DayOfWeekSelect from '@/components/ui/DayOfWeekSelect.jsx';
import { STUDENT_SORT_OPTIONS } from '@/features/students/utils/sorting.js';

export function StudentFilterSection({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  onStatusFilterChange,
  dayFilter,
  onDayChange,
  onDayFilterChange,
  instructorFilterId,
  onInstructorFilterChange,
  tagFilter,
  onTagFilterChange,
  sortBy,
  onSortChange,
  instructors = [],
  tags = [],
  hasActiveFilters,
  onResetFilters,
  showInstructorFilter = true, // Allow hiding instructor filter for non-admin views
  showStatusFilter = true, // Allow hiding status filter when instructors can't view inactive
  showMyStudentsOption = false, // Show 'My Students' option in instructor dropdown for admin instructors
  currentUserId = null, // Current user ID for 'My Students' option
  compact = false, // Mobile focused-search mode: only the search input (+ active filters notice)
  onSearchFocus,
}) {
  // Normalize handler props for backward compatibility
  const handleStatusChange = onStatusChange || onStatusFilterChange || (() => {});
  const handleDayChange = onDayChange || onDayFilterChange || (() => {});

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const searchInputRef = useRef(null);

  const hasAdvancedFilters = useMemo(() => {
    return dayFilter !== null || (showInstructorFilter && instructorFilterId !== null && instructorFilterId !== '') || (showStatusFilter && statusFilter !== 'active') || (tagFilter !== null && tagFilter !== '');
  }, [dayFilter, instructorFilterId, statusFilter, tagFilter, showInstructorFilter, showStatusFilter]);

  return (
    <div className="space-y-sm">
      {/* Search Box with Collapsible Advanced Filters - matching NewSessionForm design */}
      <div className={cn('space-y-2 bg-neutral-50 rounded-lg border border-neutral-200', compact ? 'p-2' : 'p-3')}>
        <div className={cn('flex items-center justify-between gap-2 mb-2', compact && 'hidden')}>
          <p className="text-xs font-medium text-neutral-600 text-right">🔍 חיפוש</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="gap-2 text-sm"
          >
            <span>סינון מתקדם</span>
            <ChevronDown 
              className={cn(
                "h-4 w-4 transition-transform duration-200",
                showAdvancedFilters && "rotate-180"
              )}
            />
            {hasAdvancedFilters && !showAdvancedFilters && (
              <span className="inline-flex h-2 w-2 rounded-full bg-primary" title="יש מסננים פעילים" />
            )}
          </Button>
        </div>
        <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
          <Input
            ref={searchInputRef}
            type="text"
            placeholder="חיפוש לפי שם, טלפון, תעודת זהות..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={onSearchFocus}
            onKeyDown={(e) => {
              // "Search"/Enter on the mobile keyboard closes the keyboard to reveal the results
              if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            enterKeyHint="search"
            className="pr-9 pl-9 text-right"
            dir="rtl"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="ניקוי החיפוש"
              // Keep focus (and the keyboard) in the search field while clearing
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onSearchChange('');
                searchInputRef.current?.focus();
              }}
              className="absolute left-1 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        {/* Focused-search mode: exit closes the keyboard and returns to the regular view (results are kept) */}
        {compact && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => searchInputRef.current?.blur()}
          >
            יציאה
          </Button>
        )}
        </div>

        {/* Focused-search mode: advanced filters are hidden, so make active ones visible */}
        {compact && hasAdvancedFilters && (
          <div className="flex items-center justify-between gap-2 text-xs text-amber-800" dir="rtl">
            <span>שימו לב: יש מסננים פעילים שעשויים להסתיר תלמידים</span>
            {onResetFilters && (
              <button
                type="button"
                // Keep the keyboard open while resetting
                onPointerDown={(e) => e.preventDefault()}
                onClick={onResetFilters}
                className="shrink-0 font-semibold underline"
              >
                איפוס
              </button>
            )}
          </div>
        )}

        {/* Advanced Filters - Collapsible within search box */}
        {showAdvancedFilters && !compact && (
          <div className="pt-2 border-t border-neutral-200 animate-in fade-in slide-in-from-top-2 duration-200">
            <p className="text-xs font-medium text-neutral-600 text-right mb-2">⚙️ מסננים מתקדמים</p>
            <div className="grid gap-sm sm:grid-cols-2 lg:grid-cols-4">
          {/* Status filter - only shown if showStatusFilter is true */}
          {showStatusFilter && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-neutral-600 text-right">
                סטטוס
              </label>
              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger className="text-right">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">פעילים בלבד</SelectItem>
                  <SelectItem value="inactive">לא פעילים בלבד</SelectItem>
                  <SelectItem value="all">הכל</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Day filter */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 text-right">
              יום בשבוע
            </label>
            <DayOfWeekSelect
              value={dayFilter}
              onChange={handleDayChange}
              placeholder="כל הימים"
            />
          </div>

          {/* Instructor filter - only shown if showInstructorFilter is true */}
          {showInstructorFilter && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-neutral-600 text-right">
                מדריך
              </label>
              <Select value={instructorFilterId || 'all-instructors'} onValueChange={(v) => onInstructorFilterChange(v === 'all-instructors' ? '' : v)}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="כל המדריכים" />
                </SelectTrigger>
                <SelectContent>
                  {showMyStudentsOption && currentUserId && (
                    <SelectItem value={currentUserId}>התלמידים שלי</SelectItem>
                  )}
                  <SelectItem value="all-instructors">כל המדריכים</SelectItem>
                  {instructors.filter(inst => inst?.id).map((inst) => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {inst.name || inst.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Tag filter */}
          {tags.length > 0 && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-neutral-600 text-right">
                תגית
              </label>
              <Select value={tagFilter || 'all-tags'} onValueChange={(v) => onTagFilterChange(v === 'all-tags' ? '' : v)}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="כל התגיות" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-tags">כל התגיות</SelectItem>
                  {tags.map((tag) => (
                    <SelectItem key={tag.id} value={tag.id}>
                      {tag.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}  

          {/* Sort option */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600 text-right">
              מיין לפי
            </label>
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger className="text-right">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={STUDENT_SORT_OPTIONS.SCHEDULE}>לוח זמנים</SelectItem>
                <SelectItem value={STUDENT_SORT_OPTIONS.NAME}>שם</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reset filters button */}
          {hasActiveFilters && (
            <div className="flex items-end">
              <Button
                variant="outline"
                size="sm"
                onClick={onResetFilters}
                className="w-full gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                איפוס סינונים
              </Button>
            </div>
          )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
