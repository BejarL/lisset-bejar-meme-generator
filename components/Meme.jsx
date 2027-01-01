import React from "react"

export default function Meme() {
    const [meme, setMeme] = React.useState({
        topText: "",
        bottomText: "",
        randomImage: "http://i.imgflip.com/1bij.jpg"
    })
    const [allMemes, setAllMemes] = React.useState([])
    const [isLoading, setIsLoading] = React.useState(true)
    const [error, setError] = React.useState("")

    React.useEffect(() => {
        let isMounted = true

        async function fetchMemes() {
            try {
                const response = await fetch("https://api.imgflip.com/get_memes")

                if (!response.ok) {
                    throw new Error("The meme API request failed.")
                }

                const data = await response.json()
                const memes = data?.data?.memes

                if (!data?.success || !Array.isArray(memes)) {
                    throw new Error("The meme API returned an invalid response.")
                }

                const validMemes = memes.filter(
                    meme => typeof meme?.url === "string" && meme.url.trim() !== ""
                )

                if (validMemes.length === 0) {
                    throw new Error("The meme API did not return any usable images.")
                }

                if (isMounted) {
                    setAllMemes(validMemes)
                }
            } catch {
                if (isMounted) {
                    setError("Could not load meme images. Please refresh the page to try again.")
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        fetchMemes()

        return () => {
            isMounted = false
        }
    }, [])

    function getMemeImage() {
        if (allMemes.length === 0) return

        const randomNumber = Math.floor(Math.random() * allMemes.length)
        const selectedMeme = allMemes[randomNumber]

        if (!selectedMeme?.url) return

        setMeme(prevMeme => ({
            ...prevMeme,
            randomImage: selectedMeme.url
        }))
    }

    function handleChange(event) {
        const { name, value } = event.target
        setMeme(prevMeme => ({
            ...prevMeme,
            [name]: value
        }))
    }

    return (
        <main>
            <div className="form">
                <input
                    type="text"
                    placeholder="Top text"
                    className="form-input"
                    name="topText"
                    value={meme.topText}
                    onChange={handleChange}
                />
                <input
                    type="text"
                    placeholder="Bottom text"
                    className="form-input"
                    name="bottomText"
                    value={meme.bottomText}
                    onChange={handleChange}
                />
                <button
                    className="form-button"
                    onClick={getMemeImage}
                    disabled={isLoading || allMemes.length === 0}
                >
                    Get a new meme image 🖼
                </button>
            </div>
            {isLoading && <p role="status">Loading meme images...</p>}
            {error && <p role="alert">{error}</p>}
            <div className="meme">
                <img
                    src={meme.randomImage}
                    className="meme-image"
                    alt="Selected meme template"
                />
                <h2 className="meme-text top">{meme.topText}</h2>
                <h2 className="meme-text bottom">{meme.bottomText}</h2>
            </div>
        </main>
    )
}
