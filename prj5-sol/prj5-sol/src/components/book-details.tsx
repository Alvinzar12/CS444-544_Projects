import React, { useState, useEffect } from 'react';

import { Errors } from 'cs544-js-utils';

import * as Lib from 'library-types';

import { LibraryWs } from '../lib/library-ws.js';

import { WidgetErrors } from './errors.js';

type BookDetailsProps = {
  ws: LibraryWs,
  bookUrl: string,
  errors: Errors.Err[],
  setErrors: (errors: Errors.Err[]) => void,
};

export function BookDetails(props: BookDetailsProps) : React.ReactElement {
  const { ws, bookUrl, errors, setErrors } = props;

  const [ book, setBook ] = useState<Lib.XBook>(null);
  const [ lends, setLends ] = useState<Lib.Lend[]>([]);
  const [ patronId, setPatronId ] = useState('');
  //bumped whenever the lends for this book change (checkout / return)
  //so that the lends effect below reloads them from the web services
  const [ lendsVersion, setLendsVersion ] = useState(0);
  const reloadLends = () => setLendsVersion(v => v + 1);

  //load the book whenever bookUrl changes
  useEffect(() => {
    let isOld = false;
    (async () => {
      const result = await ws.getBookByUrl(bookUrl);
      if (isOld) return;
      if (result.isOk === false) {
        setErrors(result.errors);
        setBook(null);
      }
      else {
        setBook(result.val.result);
      }
    })();
    return () => { isOld = true; };
  }, [bookUrl]);

  //load the lends for the book whenever the book or its lends change
  const isbn = book?.isbn;
  useEffect(() => {
    if (!isbn) return;
    let isOld = false;
    (async () => {
      const result = await ws.getLends(isbn);
      if (isOld) return;
      if (result.isOk === false) {
        setErrors(result.errors);
      }
      else {
        setLends(result.val);
      }
    })();
    return () => { isOld = true; };
  }, [isbn, lendsVersion]);

  const checkout = async (ev: React.FormEvent) => {
    ev.preventDefault();  //pressing enter must not reload the page
    setErrors([]);
    const result = await ws.checkoutBook({ isbn, patronId });
    if (result.isOk === false) {
      setErrors(result.errors);
    }
    else {
      setPatronId('');
      reloadLends();
    }
  };

  if (!book) return null;

  return <>
    <dl>
      <dt>ISBN</dt><dd>{book.isbn}</dd>
      <dt>Title</dt><dd>{book.title}</dd>
      <dt>Authors</dt><dd>{book.authors.join('; ')}</dd>
      <dt>Number of Pages</dt><dd>{book.pages}</dd>
      <dt>Publisher</dt><dd>{book.publisher}</dd>
      <dt>Number of Copies</dt><dd>{book.nCopies}</dd>
      <dt>Year</dt><dd>{book.year}</dd>
    </dl>

    <form className="grid-form" onSubmit={checkout}>
      <label htmlFor="patronId">Patron Id</label>
      <span>
        <input id="patronId" value={patronId}
               onChange={ev => setPatronId(ev.target.value)}/><br/>
        <WidgetErrors errors={errors} widget="patronId"/>
      </span>
      <button type="submit">Checkout Book</button>
    </form>

    <Borrowers lends={lends}/>
  </>;
}

type BorrowersProps = {
  lends: Lib.Lend[],
};

//list of patrons who currently have the book checked out
function Borrowers(props: BorrowersProps) {
  const { lends } = props;
  return <>
    <h2>Borrowers</h2>
    { lends.length === 0
      ? <span id="borrowers">No one has checked out this book</span>
      : <ul id="borrowers">
          {lends.map(lend =>
            <li key={lend.patronId}>
              <span className="content">{lend.patronId}</span>
              { /*TODO (teammate 3): "return book" link goes here; call
                  ws.returnBook(lend) then reloadLends() in BookDetails */ }
            </li>)}
        </ul>
    }
  </>;
}
