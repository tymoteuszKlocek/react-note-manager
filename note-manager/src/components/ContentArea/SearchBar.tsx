import React from "react";
import type { File } from '../ManagerPanel';
import { useState } from 'react';

type SearchBarProps = {
  onSimpleSearch: (title: string) => void;
  onAdvancedSearch: (value: string) => void;
  notices: File[];
}

const SearchBar: React.FC<SearchBarProps> = ({ onSimpleSearch, onAdvancedSearch, notices }) => {

  const [isAdvMode, setMode] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [suggestions, setSuggestions] = useState<File[]>([]);

  const handleSelect = (value: string) => {
    setQuery(value);
    setSuggestions([]);
    if (isAdvMode) {
      onAdvancedSearch(value);
    } else {
      onSimpleSearch(value);
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const value = e.currentTarget.value;
    setQuery(value);

    if (value.length > 0) {
      const options = notices.filter((note: File) => note.title.toLowerCase().includes(value.toLowerCase()));
      setSuggestions(options)
    } else {
      setSuggestions([]);
    }

    if (isAdvMode) {
      onAdvancedSearch(value);
    } else {
      onSimpleSearch(value);
    }
  }

  return (
    <div className="mb-4 relative max-w-full">
      {/* Search Input */}
      <input
        type="text"
        value={query}
        placeholder="Search..."
        onChange={handleChange}
        className="w-full p-2 border rounded focus:outline-none focus:ring focus:border-blue-300"
      />

      {/* Autocomplete Dropdown */}
      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 bg-white border rounded shadow mt-1 z-10">
          {suggestions.map(note => (
            <li
              key={note.id}
              onClick={() => handleSelect(note.title)}
              className="p-2 cursor-pointer hover:bg-gray-100"
            >
              {note.title}
            </li>
          ))}
        </ul>
      )}

      {/* Checkbox with Label */}
      <label className="flex items-center mt-2 space-x-2 cursor-pointer">
        <input
          type="checkbox"
          checked={isAdvMode}
          onChange={() => setMode(!isAdvMode)}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <span className="text-sm text-gray-700">Advanced Search</span>
      </label>
    </div>
  );
};

export default SearchBar;
