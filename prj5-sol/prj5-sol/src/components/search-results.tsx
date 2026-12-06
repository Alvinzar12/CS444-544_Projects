import React, { useState, useEffect } from 'react';

import { Errors } from 'cs544-js-utils';

import * as Lib from 'library-types';

import { NavLinks, LinkedResult, PagedEnvelope }
  from '../lib/response-envelopes.js';

import { LibraryWs } from '../lib/library-ws.js';

type SearchResultsProps = {
  ws: LibraryWs,
  search: { url: string },
  setErrors: (errors: Errors.Err[]) => void,
  onScroll: (url: string) => void,
  onDetails: (bookUrl: string) => void,
};

export function SearchResults(props: SearchResultsProps) {
  const { ws, search, setErrors, onScroll, onDetails } = props;
  const [ envelope, setEnvelope ] = useState<PagedEnvelope<Lib.XBook>>(null);

  useEffect(() => {
    let isOld = false;  //set once a newer search replaces this one
    (async () => {
      const result = await ws.findBooksByUrl(search.url);
      if (isOld) return;
      if (result.isOk === false) {
	setErrors(result.errors);
	setEnvelope(null);
      }
      else {
	setEnvelope(result.val);
      }
    })();
    return () => { isOld = true; };
  }, [search]);

  if (!envelope) return null;

  return <>
    <ScrollControls links={envelope.links} onScroll={onScroll}/>
    <ul id="search-results">
      {envelope.result.map(book =>
	<BookItem key={book.result.isbn} book={book} onDetails={onDetails}/>)}
    </ul>
    <ScrollControls links={envelope.links} onScroll={onScroll}/>
  </>;
}

type ScrollControlsProps = {
  links: NavLinks,
  onScroll: (url: string) => void,
};

function ScrollControls(props: ScrollControlsProps) {
  const { links, onScroll } = props;
  if (!links.prev && !links.next) return null;
  return <div className="scroll">
    {links.prev &&
      <a rel="prev" onClick={() => onScroll(links.prev.href)}>&lt;&lt;</a>}
    {links.next &&
      <a rel="next" onClick={() => onScroll(links.next.href)}>&gt;&gt;</a>}
  </div>;
}

type BookItemProps = {
  book: LinkedResult<Lib.XBook>,
  onDetails: (bookUrl: string) => void,
};

function BookItem(props: BookItemProps) {
  const { book, onDetails } = props;
  return <li>
    <span className="content">{book.result.title}</span>
    <a className="details" onClick={() => onDetails(book.links.self.href)}>
      details...
    </a>
  </li>;
}
