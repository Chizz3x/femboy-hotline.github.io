import React from 'react';
import {
  Autocomplete,
  AutocompleteProps,
  Chip,
  TextField,
} from '@mui/material';
import styled from 'styled-components';
import classes from '../../../utils/classes';

/**
 * Free-form tag input built on MUI Autocomplete.
 *
 * Wrapped so we control behaviour/styling in one place and can extend it later
 * (validation, tag limits, async suggestions) without touching every consumer.
 */
const InputTags = (props: NInputTags.IProps) => {
  const {
    props: innerProps = {},
    className,
    ...rest
  } = props;

  const {
    value = [],
    onChange,
    label,
    placeholder,
    helperText,
    error,
    disabled = false,
    maxTags,
    maxTagLength,
    pattern,
    allowDuplicates = false,
  } = innerProps;

  const normalize = (tag: string) => tag.trim();

  const sanitize = (raw: string[]) => {
    let next = raw.map(normalize).filter(Boolean);
    if (pattern)
      next = next.filter((t) => pattern.test(t));
    if (!allowDuplicates)
      next = Array.from(
        new Map(
          next.map((t) => [t.toLowerCase(), t]),
        ).values(),
      );
    if (maxTagLength)
      next = next.map((t) =>
        t.slice(0, maxTagLength),
      );
    if (maxTags) next = next.slice(0, maxTags);
    return next;
  };

  const handleChange = (
    _: any,
    next: string[],
  ) => {
    onChange?.(sanitize(next));
  };

  const isFull =
    !!maxTags && value.length >= maxTags;

  return (
    <InputTagsStyle
      {...rest}
      className={classes('input-tags', className)}
    >
      <Autocomplete<string, true, false, true>
        multiple
        freeSolo
        disableCloseOnSelect
        clearOnBlur={false}
        handleHomeEndKeys
        disabled={disabled || isFull}
        options={[]}
        value={value}
        onChange={handleChange}
        isOptionEqualToValue={(a, b) => a === b}
        getOptionLabel={(option) => option}
        filterSelectedOptions
        renderTags={(tagValue, getTagProps) =>
          tagValue.map((option, index) => (
            <Chip
              {...getTagProps({ index })}
              key={option}
              label={option}
              size="small"
            />
          ))
        }
        renderInput={(params) => (
          <TextField
            {...params}
            size="small"
            variant="outlined"
            label={label}
            error={error}
            helperText={helperText}
            placeholder={
              isFull
                ? `Maximum ${maxTags} tags`
                : placeholder ||
                  'Type and press Enter'
            }
          />
        )}
      />
    </InputTagsStyle>
  );
};

export default InputTags;

export namespace NInputTags {
  export interface IProps
    extends React.ComponentPropsWithRef<'div'> {
    props: {
      value?: string[];
      onChange?: (value: string[]) => void;
      label?: string;
      placeholder?: string;
      helperText?: string;
      error?: boolean;
      disabled?: boolean;
      /** Cap the number of tags. */
      maxTags?: number;
      /** Truncate longer tags to this many characters. */
      maxTagLength?: number;
      /** Only accept tags matching this pattern. */
      pattern?: RegExp;
      /** Allow the same tag twice (default false). */
      allowDuplicates?: boolean;
    } & Partial<
      Pick<
        AutocompleteProps<
          string,
          true,
          false,
          true
        >,
        'id'
      >
    >;
  }
}

const InputTagsStyle = styled.div`
  display: flex;
  flex-direction: column;

  .MuiOutlinedInput-root {
    border-radius: 4px;
  }

  .MuiChip-root {
    background-color: ${({ theme }) =>
      theme?.palette?.background?.paper};
    color: ${({ theme }) =>
      theme?.palette?.text?.primary};
  }
`;
