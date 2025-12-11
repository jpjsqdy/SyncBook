import { Component, PropsWithChildren } from 'react'
import './app.scss'

class App extends Component<PropsWithChildren> {

    componentDidMount() { }

    componentDidShow() { }

    componentDidHide() { }

    // this.props.children will be the page component
    render() {
        return this.props.children
    }
}

export default App
