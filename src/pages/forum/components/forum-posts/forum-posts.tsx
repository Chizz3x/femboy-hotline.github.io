import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Autocomplete,
  Button,
  ButtonBase,
  IconButton,
  InputAdornment,
  Skeleton,
  TextField,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Sort as SortIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import {
  Controller,
  useForm,
} from 'react-hook-form';
import React from 'react';
import useAxios from 'axios-hooks';
import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import styled from 'styled-components';
import { Paginator } from '../../../../components/paginator';
import ForumCard from '../forum-card';
import schema, {
  filterPrivateOptions,
  sortOptions,
} from './schema';
import yupValidationResolver from '../../../../utils/yupValidationResolver';
import { getUniqueId } from '../../../../scripts/unique-id-manager';
import { Auth } from '../../../../utils/auth';
import {
  API_ROUTES,
  ROUTES,
} from '../../../../routes';
import { useSelector } from '../../../../store/store';
import { CSSMediaSize } from '../../../../const';

const getDefaultForm = (
  override?: Partial<NForumPosts.IForm>,
): NForumPosts.IForm => {
  return {
    search: '',
    sortBy: 'date_created',
    sortOrder: 'desc',
    filterPrivate: 0,
    ...override,
  };
};

const perPage = 10;

export default () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] =
    useSearchParams();

  const { user } = useSelector((st) => st.user);

  const [
    {
      data: forumData,
      loading: forumDataLoading,
    },
    getForum,
  ] = useAxios(
    {
      method: 'GET',
      url: API_ROUTES.forumPosts,
    },
    { manual: true, autoCancel: true },
  );

  const posts = forumData?.data?.posts;
  const totalPosts = forumData?.data?.total;

  const {
    register,
    handleSubmit,
    setValue,
    formState,
    control,
  } = useForm<NForumPosts.IForm>({
    resolver: yupValidationResolver(schema()),
    defaultValues: getDefaultForm(
      Object.fromEntries(searchParams.entries()),
    ),
  });

  const onFilter = handleSubmit(
    async (values) => {
      if (values.search)
        searchParams.set('search', values.search);
      else searchParams.delete('search');
      if (
        values.sortBy &&
        values.sortBy !== 'date_created'
      )
        searchParams.set('sortBy', values.sortBy);
      else searchParams.delete('sortBy');
      if (
        values.sortOrder &&
        values.sortOrder !== 'desc'
      )
        searchParams.set(
          'sortOrder',
          values.sortOrder,
        );
      else searchParams.delete('sortOrder');
      if (
        values.filterPrivate &&
        values.filterPrivate !== 0
      )
        searchParams.set(
          'filterPrivate',
          values.filterPrivate.toString(),
        );
      else searchParams.delete('filterPrivate');
      searchParams.delete('page');
      setSearchParams(searchParams);
    },
  );

  const clearSearch = () => {
    searchParams.delete('search');
    setSearchParams(searchParams);
  };

  const onPageChange = (page: number) => {
    if (page === 1) searchParams.delete('page');
    else
      searchParams.set('page', page.toString());
    setSearchParams(searchParams);
  };

  const fetchForum = () => {
    getForum({
      headers: {
        Authorization: `Bearer ${Auth.getToken()}`,
        uniqueId: getUniqueId(),
      },
      params: {
        withAuthor: true,
        withVotes: true,
        countComments: true,
        offset:
          (Number(searchParams.get('page') || 1) -
            1) *
          perPage,
        limit: perPage,
        search: searchParams.get('search'),
        sortBy: searchParams.get('sortBy'),
        sortOrder: searchParams.get('sortOrder'),
        filterPrivate: searchParams.get(
          'filterPrivate',
        ),
      },
    });
  };

  React.useEffect(() => {
    fetchForum();
  }, [searchParams]);

  return (
    <ForumPostsStyle>
      <div className="forum-header">
        <form
          className="filter-form"
          onSubmit={onFilter}
        >
          <div className="form-row-horizontal">
            <div className="filters-left">
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search"
                InputProps={{
                  ...register('search'),
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: formState
                    .dirtyFields.search ? (
                    <InputAdornment position="end">
                      <ButtonBase
                        disableRipple
                        onClick={() => {
                          clearSearch();
                          setValue('search', '');
                        }}
                      >
                        <ClearIcon />
                      </ButtonBase>
                    </InputAdornment>
                  ) : null,
                }}
              />
              <Controller
                name="sortBy"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    sx={{ width: 200 }}
                    disableClearable
                    onChange={(_, data) =>
                      field.onChange(data?.value)
                    }
                    value={sortOptions.find(
                      (o) =>
                        o.value === field.value,
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Sort by"
                        inputProps={{
                          ...params.inputProps,
                          readOnly: true,
                        }}
                      />
                    )}
                    options={sortOptions}
                  />
                )}
              />
              <Controller
                name="sortOrder"
                control={control}
                render={({ field }) => (
                  <IconButton
                    onClick={() =>
                      field.onChange(
                        field.value === 'asc'
                          ? 'desc'
                          : 'asc',
                      )
                    }
                  >
                    <SortIcon
                      style={{
                        transform: `scaleY(${
                          field.value === 'asc'
                            ? -1
                            : 1
                        })`,
                        transition:
                          'transform .2s',
                      }}
                    />
                  </IconButton>
                )}
              />
              <Button type="submit">
                Search
              </Button>
            </div>
            <div className="filters-right">
              {user ? (
                <Button
                  type="button"
                  onClick={() =>
                    navigate(ROUTES.forumPostNew)
                  }
                >
                  New post
                </Button>
              ) : null}
            </div>
          </div>
          <div className="form-row">
            <Accordion className="accordion-simple accordion-filter">
              <AccordionSummary>
                <span>Advanced filters</span>
                <ExpandMoreIcon />
              </AccordionSummary>
              <AccordionDetails>
                <Controller
                  name="filterPrivate"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete<
                      (typeof filterPrivateOptions)[number],
                      false,
                      true,
                      false
                    >
                      sx={{ width: 200 }}
                      disableClearable
                      onChange={(_, data) =>
                        field.onChange(
                          data?.value,
                        )
                      }
                      value={filterPrivateOptions.find(
                        (o) =>
                          o.value === field.value,
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          label="Private"
                          inputProps={{
                            ...params.inputProps,
                            readOnly: true,
                          }}
                        />
                      )}
                      options={
                        filterPrivateOptions
                      }
                    />
                  )}
                />
              </AccordionDetails>
            </Accordion>
          </div>
        </form>
      </div>
      <div className="forum-list">
        {forumDataLoading ? (
          Array.from({ length: perPage }).map(
            (_, i) => (
              <Skeleton
                key={i}
                height={50}
                variant="rectangular"
              />
            ),
          )
        ) : !posts?.length ? (
          <div className="no-posts-message">
            No posts
          </div>
        ) : null}
        {posts?.map((m: any, i: number) => (
          <ForumCard
            key={i}
            forum={m}
            isAuthor={
              user &&
              m?.author &&
              user?._id === m?.author?._id
            }
            refetchPosts={fetchForum}
          />
        ))}
      </div>
      <Paginator
        props={{
          total: totalPosts,
          perPage,
        }}
        paginationProps={{
          page: Number(
            searchParams.get('page') || 1,
          ),
          onChange: (_, page) =>
            onPageChange(page),
        }}
      />
    </ForumPostsStyle>
  );
};

export namespace NForumPosts {
  export interface IForm {
    search?: string;
    sortBy?: string;
    sortOrder?: string;
    filterPrivate?: number;
  }
}

const ForumPostsStyle = styled.div`
  .no-posts-message {
    display: flex;
    justify-content: center;
  }

  .forum-header {
    margin-bottom: 16px;
    background-color: ${({ theme }) =>
      theme?.palette?.background_2?.default};
    padding: 10px;
    width: 100%;
    box-sizing: border-box;
    border-radius: 10px;
    .filter-form {
      display: flex;
      flex-direction: column;
      row-gap: 12px;
      .form-row-horizontal {
        align-items: center;
        display: flex;
        column-gap: 12px;
        flex-wrap: wrap;
        .filters-left {
          display: flex;
          align-items: center;
          column-gap: 12px;
          flex: 1;
          min-width: 0;
          .MuiTextField-root {
            flex: 1;
            min-width: 0;
          }
          .MuiAutocomplete-root {
            flex: 0 0 200px;
          }
        }
        .filters-right {
          display: flex;
          justify-content: flex-end;
          column-gap: 12px;
        }
      }
      .form-row {
        //
      }
    }
  }

  .accordion-filter {
    .MuiAccordionDetails-root {
      display: flex;
    }
  }

  .forum-list {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    row-gap: 18px;
    padding: 12px;
  }

  .paginator {
    display: flex;
    justify-content: center;
  }

  ${CSSMediaSize.phone_big} {
    .forum-header {
      .filter-form {
        .form-row-horizontal {
          flex-direction: column;
          align-items: stretch;
          row-gap: 10px;
          .filters-left {
            display: grid;
            grid-template-columns: 1fr auto auto;
            align-items: center;
            gap: 10px;
            width: 100%;
            .MuiTextField-root {
              grid-column: 1 / -1;
              width: 100%;
              min-width: 0;
            }
            .MuiAutocomplete-root {
              grid-column: 1;
              width: 100%;
              min-width: 0;
            }
            .MuiAutocomplete-root
              .MuiOutlinedInput-root {
              width: 100%;
            }
            > button {
              justify-self: start;
              white-space: nowrap;
            }
          }
          .filters-right {
            justify-content: flex-start;
            width: 100%;
          }
        }
      }
    }
  }
`;
