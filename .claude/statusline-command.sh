#!/bin/bash
input=$(cat)

# Extract values from JSON
current_dir=$(echo "$input" | jq -r '.workspace.current_dir')
model=$(echo "$input" | jq -r '.model.display_name')
context_remaining=$(echo "$input" | jq -r '.context_window.remaining_percentage // empty')

# Build the status line
if [ -n "$context_remaining" ]; then
  echo "$current_dir | $model | Context: $context_remaining% remaining"
else
  echo "$current_dir | $model"
fi
