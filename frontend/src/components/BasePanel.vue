<template>
    <!-- 제목과 하단은 Named Slot, 본문은 기본 Slot으로 받는다. -->
    <section>
        <header>
            <slot name="header"></slot>
        </header>

        <slot></slot>

        <footer>
            <slot name="footer"></slot>
        </footer>
    </section>
</template>