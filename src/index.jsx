/**
 * This example Kick will simply print all of the items currently selected
 * in Sidekick to a hard-coded, onscreen dialog box.
 * 
 * Additionally, the Kick will leverage the `xyFetch` functionality, provided
 * by Sidekick itself via module federation, to fetch the details of the first
 * item in the list of selected Sidekick items and it will then print them to
 * the browser console.
 *
 * This example is intended to show simply how you can register a Kick with
 * Sidekick as a React component, and then leverage the xyFetch functionality
 * to interact with the Create API.
 *
 * Your Kick should be defined as an ES6 module which, at minimum, exports
 * a function called `registerKicks`. This function should return an object
 * with a `kicks` property, which should be an array of the Kicks you want
 * to register with Sidekick. You can register more than one Kick at a time.
 */
import {useCallback, useEffect, useState} from "react";
import {createPortal} from "react-dom";

// This is only necessary for this example, normally we will use Create's UI components.
import './index.css';

/**
 * `SimpleKickComponent`
 * This variable is the Kick itself, the UI component that will be presented
 * to the end user within Sidekick. The Kick is a React component.
 *
 * The component itself receives the `onReady` prop, a function
 * that your Kick should call when it is ready to be executed.
 * When calling `onReady`, your component must pass an object with an `execute` property:
 * a function that defines the behavior of your Kick when it is activated by the end user.
 *
 * Also, the component receives the `xyFetch` prop, an object that provides various functions for accessing the Create API.
 * It provides a "fetch" method, a wrapper for the Web Browser's native Fetch_API (https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
 * that allows you to make requests to the Create API and also automatically handles the authentication logic, so you don't need to worry about it.
 * Authentication will come from user who is currently using the Kick.
 **/
const SimpleKickComponent = ({onReady, xyFetch}) => {
    /**
     * This is how we track whether our dialog should be open or closed.
     * The default is `false`, which is "closed".
     **/
    const [open, setOpen] = useState(false);

    /**
     * Function to fetch document details using Create API,
     * This will be called by our `execute` function, which is called
     * when the user activates our Kick from Sidekick.
     * 
     * Note that this function is wrapped in React's `useCallback` hook (https://react.dev/reference/react/useCallback),
     * which requires that any variable dependencies from outside of the declared function must be passed as an array as the second
     * argument, which makes the variables available within the scope of the function itself.
     * 
     * In this case, we need the `xyFetch` object passed to us from Sidekick, so we must add it to the array of dependencies below.
     */
    const fetchDocument = useCallback(async (documentGuid) => {
        /**
         *  Prepare API request search query params (https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)
         */
        const params = new URLSearchParams({
            concern: 'body',
            rootGuid: documentGuid,
        });

        /**
         * xyFetch - an object that provides various functions for accessing the Create API.
         * It provides a "fetch" method, a wrapper for the Web Browser's native Fetch_API (https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
         * that allows you to make requests to the Create API and also automatically handles the authentication logic, so you don't need to worry about it.
         * 
         * In this case, we are making a request for the given document's details using the document GUID passed, as well as the search
         * query params we compiled above.
         */
        const response = await xyFetch.fetch(`/editor/entity/${documentGuid}?${params.toString()}`, {
            method: 'GET',
        });

        if (!response.ok) {
            throw new Error('Failed to fetch document');
        }

        return await response.json();
    }, [xyFetch]);

    /**
     * `execute`
     * This function is what will be wrapped in an object and passed
     * to the `onReady` prop, which will be run when the Kick is
     * activated in the Sidekick.
     *
     * This function can accept the `items` argument which will be a list
     * of items selected by the user in Sidekick when they activate this Kick.
     *
     * This function must be wrapped in React's `useCallback` hook (https://react.dev/reference/react/useCallback).
     *
     * This particular function will simply log the list of items that
     * were selected by the user in Sidekick to the browser's DevTools,
     * then it will make a request for the details of the first item selected
     * using the `fetchDocument` function we declared above and log those
     * details to the browser's DevTools
     */
    const execute = useCallback(async (items) => {
        // This will print the currently-selected Sidekick items to the browser console, and open our dialog
        console.log('Sidekick items:', items);

        if (items.length) {
            // Get first selected document from Sidekick
            const firstItem = items[0];
            // Fetch the document details using our `fetchDocument` function and log to the browser console
            const document = await fetchDocument(firstItem.id);
            console.log('First document:', document);
        }

        // Open our dialog
        setOpen(true);
    }, [fetchDocument]);

    const handleClose = useCallback(() => {
        // This will close the dialog
        setOpen(false);
    }, []);

    /**
     * This call to React's `useEffect` hook (https://react.dev/reference/react/useEffect)
     * is what binds our `execute` function to Sidekick for use.
     * 
     * It registers our `execute` function with Sidekick by wrapping the function
     * in an object, with the function being the value of the `execute` property,
     * and then passing to the `onReady` prop we received above.
     *
     * React's hooks system requires that any dependencies be declared explicitly as an array in
     * the second argument to the hook. In this case, we need both the `onReady` prop from our
     * component, as well as the `execute` function we declared above, so we must provide
     * `[onReady, execute]` as the second argument to the `useEffect` hook.
     *
     * `onReady({ execute })`` is the shorthand equivalent of `onReady({ execute: execute })``
     */
    useEffect(() => {
        onReady({execute})
    }, [onReady, execute]);

    if (!open) {
        return null;
    }

    /**
     * Here, we are returning some JSX to be shown when activating our Kick (React component)
     * Normally, JSX would be transformed into child HTML nodes within the target HTML element that the parent of this component is using;
     * however, React's `createPortal()` functionality allows us to specify the exact place in the HTML that our JSX should be rendered.
     * In this case, we are saying that this JSX should be transformed into HTML as a direct child of the document body, because we will
     * show this as a dialog (see the index.css file).
     * 
     * https://react.dev/reference/react-dom/createPortal
     */
    return createPortal(
        <div className="simple-kick-dialog">
            <p>Hello world!</p>
            <a onClick={handleClose} href="#">Close</a>
        </div>, document.body);
}


/**
 * At minimum, our module must export a function called `registerKicks`.
 * This function should return an object with a `kicks` property, which
 * should be an array of the Kicks you want to register with Sidekick.
 *
 * Each Kick should be an object in the following form:
 *
 * ```
 * {
 *  id: <string> - The unique ID of your Kick
 *  name: <string> - The name of the Kick shown in Sidekick
 *  description: <string> - The description of the Kick shown in Sidekick
 *  position: <integer> - The preferred relative position of the Kick in Sidekick
 *  component: <function> - The React component of your Kick
 * }
 * ```
 *
 * You can register more than one Kick at a time.
 */
export const registerKicks = () => {
    return {
        kicks: [{
            id: 'xy-fetch-kick',
            name: 'xyFetch Kick',
            description: 'This is a simple kick using xyFetch',
            position: 1000,
            component: SimpleKickComponent
        }],
    };
};