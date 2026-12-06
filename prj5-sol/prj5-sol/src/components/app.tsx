import React, { useState } from 'react';

import { Errors } from 'cs544-js-utils';

//types defined in library.ts in earlier projects
import * as Lib from 'library-types';


import { NavLinks, LinkedResult, PagedEnvelope, SuccessEnvelope }
  from '../lib/response-envelopes.js';

import { makeLibraryWs, LibraryWs } from '../lib/library-ws.js';

import { makeQueryUrl } from '../lib/utils.js';

import { GlobalErrors, WidgetErrors } from './errors.js';
import { SearchResults } from './search-results.js';
import { BookDetails } from './book-details.js';

type AppProps = {
  wsUrl: string
};

export function App(props: AppProps) {

  const { wsUrl } = props;

  //TODO
  const [ ws ] = useState(makeLibraryWs(wsUrl));
  const [ text, setText ] = useState('');
  //a new object for every search, so repeating a search runs it again
  const [ search, setSearch ] = useState<{ url: string }>(null);
  const [ bookUrl, setBookUrl ] = useState('');
  const [ errors, setErrors ] = useState<Errors.Err[]>([]);

  const showResults = (url: string) => {
    setErrors([]);
    setBookUrl('');
    setSearch({ url });
  };

  const showDetails = (url: string) => {
    setErrors([]);
    setBookUrl(url);
  };

  const doSearch = () => {
    const url = makeQueryUrl(`${wsUrl}/api/books`, { search: text });
    showResults(url.href);
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();  //pressing enter must not reload the page
    doSearch();
  };

  //ids of the widgets on the screen which can have errors
  const widgets = bookUrl ? [ 'search', 'patronId' ] : [ 'search' ];

  return <>
    <GlobalErrors errors={errors} widgets={widgets}/>

    <form className="grid-form" onSubmit={submit}>
      <label htmlFor="search">Search</label>
      <span>
	<input id="search" value={text}
	       onChange={ev => setText(ev.target.value)}
	       onBlur={doSearch}/><br/>
	<WidgetErrors errors={errors} widget="search"/>
      </span>
    </form>

    <div id="result">
    { /*TODO*/ }
    { bookUrl
      ? <BookDetails key={bookUrl} ws={ws} bookUrl={bookUrl}
		     errors={errors} setErrors={setErrors}/>
      : search &&
	<SearchResults ws={ws} search={search} setErrors={setErrors}
		       onScroll={showResults} onDetails={showDetails}/>
    }
    </div>

   </>

}


