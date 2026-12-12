import { useState, useImperativeHandle } from "react";

const Togglable = (props) => {
    const [visible, setVisible] = useState(false)
    const hideWhenNotVisible = { display: visible ? 'none' : '' };
    const showWhenVisible = { display: visible ? '' : 'none' };
    const toggleVisibility = () => {
        setVisible(!visible)
    }
    useImperativeHandle(props.ref, () => {
        return { toggleVisibility }
    })
    return (
        <>
            <div style={hideWhenNotVisible}>
                <button onClick={toggleVisibility}>{props.buttonLabel}</button>
            </div>
            <div style={showWhenVisible}>
                {props.children}
                <button onClick={toggleVisibility}>cancel</button>
            </div>
        </>
    )
}
export default Togglable